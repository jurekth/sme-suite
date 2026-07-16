import { implement } from "@orpc/server";
import type { Context } from "./context";
import { appContract } from "@sme-suite/api/routers/index";
import { db } from "@sme-suite/db";
import { project, projectMember } from "@sme-suite/db/schema/project";
import type { ProjectId, UserId } from "@sme-suite/domain";
import { and, eq } from "drizzle-orm";

const authMiddleware = implement(appContract)
    .$context<Context>()
    .middleware(async ({ context, next, errors }) => {
        if (!('UNAUTHORIZED' in errors)) {
            throw new Error('Contract is missing UNAUTHORIZED error')
        }

        if (!context.session?.user) {
            throw errors.UNAUTHORIZED()
        }

        return next({
            context: {
                session: {
                    ...context.session,
                    user: {
                        ...context.session.user,
                        id: context.session.user.id as UserId,                        
                    }
                },
            },
        });
    });

export const publicProcedure = implement(appContract).$context<Context>()
export const protectedProcedure = publicProcedure.use(authMiddleware)
export const ownedProjectProcedure = protectedProcedure.use(async ({ input, context, errors, next }) => {
    if (!('FORBIDDEN' in errors)) {
        throw new Error('Contract is missing FORBIDDEN error')
    }

    if (!input || typeof input !== "object" || !("projectId" in input)) {
        throw new Error("ownedProjectProcedure requires input.projectId")
    }

    const ownedProject = await assertOwnedProject(
        input.projectId as ProjectId,
        context.session.user.id,
        () => errors.FORBIDDEN(),
    )

    return next({
        context: {
            ...context,
            project: ownedProject,
        },
    })
})

export type ProjectAccessRole = "owner" | "member"

/**
 * Resolve a user's access to a project.
 *
 * Access is granted to the project owner (`project.userOwnerId`) or to any user
 * with a `project_member` row. Owner-only operations (delete, billing, member
 * management) should pass `{ requireOwner: true }`.
 *
 * Calls `forbidden()` (which is expected to throw) when access is denied.
 */
export async function assertProjectAccess(
    projectId: ProjectId,
    userId: UserId,
    forbidden: () => unknown,
    opts?: { requireOwner?: boolean },
): Promise<{ project: typeof project.$inferSelect; role: ProjectAccessRole }> {
    const foundProject = await db.query.project.findFirst({
        where: eq(project.id, projectId),
    })

    if (!foundProject) {
        throw forbidden()
    }

    let role: ProjectAccessRole | null =
        foundProject.userOwnerId === userId ? "owner" : null

    if (!role) {
        const membership = await db.query.projectMember.findFirst({
            where: and(
                eq(projectMember.projectId, projectId),
                eq(projectMember.userId, userId),
            ),
        })
        if (membership) {
            role = "member"
        }
    }

    if (!role || (opts?.requireOwner && role !== "owner")) {
        throw forbidden()
    }

    return { project: foundProject, role }
}

/**
 * Backwards-compatible access check used by content handlers
 * (blog/page/form/media/site-layout/analytics/domain). Grants access to the
 * owner or any member and returns the project row, matching the previous
 * sole-owner helper's return shape.
 */
export async function assertOwnedProject(
    projectId: ProjectId,
    userId: UserId,
    forbidden: () => unknown,
) {
    const { project: foundProject } = await assertProjectAccess(
        projectId,
        userId,
        forbidden,
    )

    return foundProject
}
