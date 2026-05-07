import { implement } from "@orpc/server";
import type { Context } from "./context";
import { appContract } from "@sme-suite/api/routers/index";
import { db } from "@sme-suite/db";
import { project } from "@sme-suite/db/schema/project";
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

export async function assertOwnedProject(
    projectId: ProjectId,
    userId: UserId,
    forbidden: () => unknown,
) {
    const foundProject = await db.query.project.findFirst({
        where: and(
            eq(project.id, projectId),
            eq(project.userOwnerId, userId),
        ),
    })

    if (!foundProject) {
        throw forbidden()
    }

    return foundProject
}
