import { db } from "@sme-suite/db";
import * as authSchema from "@sme-suite/db/schema/auth";
import * as subscriptionSchema from "@sme-suite/db/schema/subscription";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { stripe } from "@better-auth/stripe";
import Stripe from "stripe";
import { env } from "@sme-suite/env/server"

const stripeClient = new Stripe(env.STRIPE_SECRET_KEY, {
  apiVersion: "2026-03-25.dahlia",
});

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: {
      ...authSchema,
      ...subscriptionSchema,
    },
  }),
  trustedOrigins: [env.CORS_ORIGIN],
  emailAndPassword: {
    enabled: true,
  },
  advanced: {
    defaultCookieAttributes: {
      sameSite: "lax",
      secure: false,
      httpOnly: true,
    },
  },
  plugins: [
    stripe({
      stripeClient,
      stripeWebhookSecret: env.STRIPE_WEBHOOK_SECRET,
      createCustomerOnSignUp: true,
      subscription: {
        enabled: true,
        plans: [
          {
            name: "pro",
            priceId: env.STRIPE_PRO_PRICE_ID,
            limits: {
              projects: Infinity,
            },
          },
          {
            name: "pro_yearly",
            priceId: env.STRIPE_PRO_YEARLY_PRICE_ID,
            limits: {
              projects: Infinity,
            },
          },
        ],
      },
    }),
  ],
});
