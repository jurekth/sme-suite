import { implement } from "@orpc/server";
import type { Context } from "./context";
import { appContract } from "@sme-suite/api/routers/index";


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
                session: context.session,
            },
        });
    });

export const publicProcedure = implement(appContract).$context<Context>()
export const protectedProcedure = publicProcedure.use(authMiddleware)