import { db } from "@sme-suite/db";
import * as authSchema from "@sme-suite/db/schema/auth";
import * as subscriptionSchema from "@sme-suite/db/schema/subscription";
import { project } from "@sme-suite/db/schema/project";
import { ProjectIdSchema } from "@sme-suite/domain";
import { enqueue } from "@sme-suite/queue";
import { eq } from "drizzle-orm";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { stripe } from "@better-auth/stripe";
import Stripe from "stripe";
import { env } from "@sme-suite/env/server"

const stripeClient = new Stripe(env.STRIPE_SECRET_KEY, {
  apiVersion: "2026-04-22.dahlia",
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
  trustedOrigins: env.CORS_ORIGIN.split(",").map((origin) => origin.trim()),
  emailAndPassword: {
    enabled: true,
    revokeSessionsOnPasswordReset: true,
    // Reset-password mail is sent out-of-band via the email queue.
    sendResetPassword: async ({ user, url }) => {
      await enqueue("email", {
        kind: "reset-password",
        to: user.email,
        url,
        recipientName: user.name,
      });
    },
  },
  emailVerification: {
    sendOnSignUp: true,
    // Leave `emailAndPassword.requireEmailVerification` off for now so existing
    // logins keep working; flip it on once verification UX is in place.
    sendVerificationEmail: async ({ user, url }) => {
      await enqueue("email", {
        kind: "verify",
        to: user.email,
        url,
        recipientName: user.name,
      });
    },
  },
  user: {
    changeEmail: {
      enabled: true,
    },
  },
  databaseHooks: {
    user: {
      create: {
        after: async (user) => {
          await enqueue("email", {
            kind: "welcome",
            to: user.email,
            recipientName: user.name,
          });
        },
      },
    },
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
        // Subscriptions are scoped to a project via `referenceId = projectId`.
        // Only the project owner may manage that project's billing. Legacy
        // self-referenced subscriptions (referenceId === user.id) are allowed.
        authorizeReference: async ({ user, referenceId }) => {
          if (referenceId === user.id) return true;
          const parsed = ProjectIdSchema.safeParse(referenceId);
          if (!parsed.success) return false;
          const found = await db.query.project.findFirst({
            where: eq(project.id, parsed.data),
          });
          return found?.userOwnerId === user.id;
        },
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
