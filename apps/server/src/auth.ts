import { implement } from "@orpc/server";
import type { Context } from "./context";
import { appContract } from "@sme-suite/api/routers/index";
import type { UserId } from "@sme-suite/domain";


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