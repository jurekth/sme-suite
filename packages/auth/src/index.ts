import { db } from "@sme-suite/db";
import * as authSchema from "@sme-suite/db/schema/auth";
import * as subscriptionSchema from "@sme-suite/db/schema/subscription";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { stripe } from "@better-auth/stripe";
import Stripe from "stripe";
import { env } from "@sme-suite/env/server"
import { parseOriginList } from "@sme-suite/env/origins";

const stripeClient = new Stripe(env.STRIPE_SECRET_KEY, {
  apiVersion: "2026-03-25.dahlia",
});

export const auth = betterAuth({
  baseURL: env.BETTER_AUTH_URL,
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: {
      ...authSchema,
      ...subscriptionSchema,
    },
  }),
  trustedOrigins: parseOriginList(env.CORS_ORIGIN),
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
        getCheckoutSessionParams: async (_ctx, request) => {
          const origin = request ? new URL(request.url).origin : ""
          const callbackUrl = request?.headers.get("x-return-url") || `${origin}/`
          const returnUrl = `${origin}/api/auth/subscription/success?callbackURL=${encodeURIComponent(callbackUrl)}&checkoutSessionId={CHECKOUT_SESSION_ID}`

          return {
            params: {
              ui_mode: "embedded_page",
              redirect_on_completion: "if_required",
              return_url: returnUrl,
              success_url: undefined,
              cancel_url: undefined,
              consent_collection: {
                terms_of_service: "required",
              },
              custom_text: {
                terms_of_service_acceptance: {
                  message: "I agree to the [Terms of Service]({origin}/terms-of-service) and [Refund Policy]({origin}/refund-policy)",
                },
              },
            },
          }
        },
      },
    }),
  ],
});
