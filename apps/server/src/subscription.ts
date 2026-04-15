import { db } from "@sme-suite/db";
import { protectedProcedure } from "./auth";
import { env } from "@sme-suite/env/server";

export const getActiveSubscription = protectedProcedure.subscription.getActive
    .handler(async ({ context }) => {
        const userId = context.session.user.id;

        const activeSubscription = await db.query.subscription.findFirst({
            where: (s, { eq, and, or }) =>
                and(
                    eq(s.userId, userId),
                    or(eq(s.status, "active"), eq(s.status, "canceled")),
                ),
            orderBy: (s, { desc }) => desc(s.createdAt),
        });

        return activeSubscription ?? null;
    });

export const getCheckoutUrl = protectedProcedure.subscription.getCheckoutUrl
    .handler(async ({ input, context }) => {
        const userId = context.session.user.id;
        const email = context.session.user.email;

        const baseUrl = env.BETTER_AUTH_URL;
        const params = new URLSearchParams({
            products: input.productId,
            customerExternalId: userId,
            ...(email ? { customerEmail: email } : {}),
        });

        return {
            url: `${baseUrl}/polar/checkout?${params.toString()}`,
        };
    });

export const getPortalUrl = protectedProcedure.subscription.getPortalUrl
    .handler(async ({ context, errors }) => {
        const userId = context.session.user.id;

        const sub = await db.query.subscription.findFirst({
            where: (s, { eq }) => eq(s.userId, userId),
            orderBy: (s, { desc }) => desc(s.createdAt),
        });

        if (!sub) {
            throw errors.NO_SUBSCRIPTION();
        }

        const baseUrl = env.BETTER_AUTH_URL;
        return {
            url: `${baseUrl}/polar/portal`,
        };
    });
