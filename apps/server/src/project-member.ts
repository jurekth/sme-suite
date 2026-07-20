import { db } from "@sme-suite/db"
import { and, eq } from "drizzle-orm"
import { protectedProcedure, assertProjectAccess } from "./auth"
import { getProjectEntitlements } from "./plan"
import { projectMember } from "@sme-suite/db/schema/project"
import { crmContact } from "@sme-suite/db/schema/crm"
import { user } from "@sme-suite/db/schema/auth"

export const listProjectMembers = protectedProcedure.projectMember.list
    .handler(async ({ input, context, errors }) => {
        // Any member (or the owner) can view the member list.
        const { project } = await assertProjectAccess(
            input.projectId,
            context.session.user.id,
            errors.NOT_FOUND,
        )

        const owner = await db.query.user.findFirst({
            where: eq(user.id, project.userOwnerId),
        })

        const members = await db
            .select({
                userId: projectMember.userId,
                name: user.name,
                email: user.email,
            })
            .from(projectMember)
            .innerJoin(user, eq(user.id, projectMember.userId))
            .where(eq(projectMember.projectId, input.projectId))

        return [
            ...(owner
                ? [{
                    userId: owner.id,
                    name: owner.name,
                    email: owner.email,
                    role: "owner" as const,
                }]
                : []),
            ...members.map((m) => ({
                userId: m.userId,
                name: m.name,
                email: m.email,
                role: "member" as const,
            })),
        ]
    })

export const addProjectMember = protectedProcedure.projectMember.add
    .handler(async ({ input, context, errors }) => {
        // Only the owner may add members.
        const { project, role } = await assertProjectAccess(
            input.projectId,
            context.session.user.id,
            errors.NOT_FOUND,
        )
        if (role !== "owner") {
            throw errors.FORBIDDEN()
        }

        const invitee = await db.query.user.findFirst({
            where: eq(user.email, input.email),
        })
        if (!invitee) {
            throw errors.USER_NOT_FOUND()
        }

        if (invitee.id === project.userOwnerId) {
            throw errors.ALREADY_MEMBER()
        }

        const existing = await db.query.projectMember.findFirst({
            where: and(
                eq(projectMember.projectId, input.projectId),
                eq(projectMember.userId, invitee.id),
            ),
        })
        if (existing) {
            throw errors.ALREADY_MEMBER()
        }

        // Plan limit: free projects cannot add members beyond the owner.
        const entitlements = await getProjectEntitlements(input.projectId)
        const memberCount = await db.$count(
            projectMember,
            eq(projectMember.projectId, input.projectId),
        )
        if (memberCount >= entitlements.maxMembers) {
            throw errors.UPGRADE_REQUIRED()
        }

        await db.insert(projectMember).values({
            projectId: input.projectId,
            userId: invitee.id,
            role: "member",
        })

        return {
            userId: invitee.id,
            name: invitee.name,
            email: invitee.email,
            role: "member" as const,
        }
    })

export const removeProjectMember = protectedProcedure.projectMember.remove
    .handler(async ({ input, context, errors }) => {
        // Only the owner may remove members.
        const { role } = await assertProjectAccess(
            input.projectId,
            context.session.user.id,
            errors.NOT_FOUND,
        )
        if (role !== "owner") {
            throw errors.FORBIDDEN()
        }

        await db.transaction(async (tx) => {
            await tx
                .update(crmContact)
                .set({ assignedToUserId: null, updatedAt: new Date() })
                .where(and(
                    eq(crmContact.projectId, input.projectId),
                    eq(crmContact.assignedToUserId, input.userId),
                ))

            await tx
                .delete(projectMember)
                .where(and(
                    eq(projectMember.projectId, input.projectId),
                    eq(projectMember.userId, input.userId),
                ))
        })

        return { success: true }
    })
