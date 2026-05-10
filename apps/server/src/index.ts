import { OpenAPIHandler } from "@orpc/openapi/fetch";
import { OpenAPIReferencePlugin } from "@orpc/openapi/plugins";
import { onError } from "@orpc/server";
import { RPCHandler } from "@orpc/server/fetch";
import { ZodToJsonSchemaConverter } from "@orpc/zod/zod4";
import { createContext } from "./context";
import { appRouter } from "./implement";
import { auth } from "@sme-suite/auth";
import { db } from "@sme-suite/db";
import { user } from "@sme-suite/db/schema/auth";
import { subscription as subscriptionTable } from "@sme-suite/db/schema/subscription";
import { FormIdSchema, type UserId } from "@sme-suite/domain";
import { env } from "@sme-suite/env/server";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { logger } from "hono/logger";
import { eq } from "drizzle-orm";
import { randomUUID } from "node:crypto";
import { inspect } from "node:util";
import Stripe from "stripe";
import { handleCaddyAsk } from "./project-domain";
import { createPublicFormSubmission } from "./form";

const stripe = new Stripe(env.STRIPE_SECRET_KEY, {
  apiVersion: "2026-03-25.dahlia",
});

const currentSubscriptionStatuses = new Set<Stripe.Subscription.Status>([
  "active",
  "trialing",
  "past_due",
  "unpaid",
  "paused",
]);

const subscriptionStatusPriority: Record<string, number> = {
  active: 5,
  trialing: 4,
  past_due: 3,
  unpaid: 2,
  paused: 1,
  incomplete: 0,
  incomplete_expired: 0,
  canceled: 0,
};

function getPlanFromPriceId(priceId: string): "pro" | "pro_yearly" | null {
  if (priceId === env.STRIPE_PRO_YEARLY_PRICE_ID) return "pro_yearly";
  if (priceId === env.STRIPE_PRO_PRICE_ID) return "pro";
  return null;
}

function getSubscriptionItem(subscription: Stripe.Subscription) {
  return subscription.items.data[0];
}

function getProductName(subscription: Stripe.Subscription): string | null {
  const product = getSubscriptionItem(subscription)?.price.product;
  return typeof product === "object" && product && !("deleted" in product) ? product.name : null;
}

function getCurrentStripeSubscription(subscriptions: Stripe.Subscription[]): Stripe.Subscription | null {
  const currentSubscriptions = subscriptions.filter((subscription) =>
    currentSubscriptionStatuses.has(subscription.status),
  );

  if (!currentSubscriptions.length) return null;

  return currentSubscriptions.sort((left, right) => {
    const statusDiff =
      (subscriptionStatusPriority[right.status] ?? 0) - (subscriptionStatusPriority[left.status] ?? 0);

    if (statusDiff !== 0) return statusDiff;

    const rightPeriodEnd = getSubscriptionItem(right)?.current_period_end ?? 0;
    const leftPeriodEnd = getSubscriptionItem(left)?.current_period_end ?? 0;

    return rightPeriodEnd - leftPeriodEnd;
  })[0] ?? null;
}

async function getStripeCustomerId(userId: UserId, fallbackCustomerId?: string | null) {
  if (fallbackCustomerId) return fallbackCustomerId;

  const foundUser = await db.query.user.findFirst({
    where: eq(user.id, userId),
  });

  return foundUser?.stripeCustomerId ?? null;
}

async function syncLocalSubscription(userId: UserId, customerId: string, stripeSubscription: Stripe.Subscription) {
  const item = getSubscriptionItem(stripeSubscription);
  if (!item) return;

  const plan = getPlanFromPriceId(item.price.id) ?? "pro";
  const existingSubscription = await db.query.subscription.findFirst({
    where: eq(subscriptionTable.stripeSubscriptionId, stripeSubscription.id),
  });

  const payload = {
    plan,
    referenceId: userId,
    stripeCustomerId: customerId,
    stripeSubscriptionId: stripeSubscription.id,
    status: stripeSubscription.status,
    periodStart: item.current_period_start ? new Date(item.current_period_start * 1000) : null,
    periodEnd: item.current_period_end ? new Date(item.current_period_end * 1000) : null,
    trialStart: stripeSubscription.trial_start ? new Date(stripeSubscription.trial_start * 1000) : null,
    trialEnd: stripeSubscription.trial_end ? new Date(stripeSubscription.trial_end * 1000) : null,
    cancelAtPeriodEnd: stripeSubscription.cancel_at_period_end,
    cancelAt: stripeSubscription.cancel_at ? new Date(stripeSubscription.cancel_at * 1000) : null,
    canceledAt: stripeSubscription.canceled_at ? new Date(stripeSubscription.canceled_at * 1000) : null,
    endedAt: stripeSubscription.ended_at ? new Date(stripeSubscription.ended_at * 1000) : null,
    billingInterval: item.price.recurring?.interval ?? null,
    updatedAt: new Date(),
  };

  if (existingSubscription) {
    await db
      .update(subscriptionTable)
      .set(payload)
      .where(eq(subscriptionTable.id, existingSubscription.id));
    return;
  }

  await db.insert(subscriptionTable).values({
    id: randomUUID(),
    ...payload,
  });
}

function serializeSubscription(customerId: string, stripeSubscription: Stripe.Subscription) {
  const item = getSubscriptionItem(stripeSubscription);
  if (!item) return null;

  return {
    id: stripeSubscription.id,
    plan: getPlanFromPriceId(item.price.id) ?? "pro",
    status: stripeSubscription.status,
    stripeCustomerId: customerId,
    stripeSubscriptionId: stripeSubscription.id,
    periodStart: item.current_period_start ? new Date(item.current_period_start * 1000).toISOString() : null,
    periodEnd: item.current_period_end ? new Date(item.current_period_end * 1000).toISOString() : null,
    trialStart: stripeSubscription.trial_start ? new Date(stripeSubscription.trial_start * 1000).toISOString() : null,
    trialEnd: stripeSubscription.trial_end ? new Date(stripeSubscription.trial_end * 1000).toISOString() : null,
    cancelAtPeriodEnd: stripeSubscription.cancel_at_period_end,
    cancelAt: stripeSubscription.cancel_at ? new Date(stripeSubscription.cancel_at * 1000).toISOString() : null,
    canceledAt: stripeSubscription.canceled_at ? new Date(stripeSubscription.canceled_at * 1000).toISOString() : null,
    endedAt: stripeSubscription.ended_at ? new Date(stripeSubscription.ended_at * 1000).toISOString() : null,
    billingInterval: item.price.recurring?.interval ?? null,
    productName: getProductName(stripeSubscription),
    priceId: item.price.id,
  };
}

const app = new Hono();

app.use(logger());
app.use(
  "/*",
  cors({
    origin: (origin, c) => {
      if (c.req.path.startsWith("/api/public/forms/")) {
        return origin || env.CORS_ORIGIN.split(",")[0];
      }

      if (!origin) return env.CORS_ORIGIN.split(",")[0];
      const allowedOrigins = env.CORS_ORIGIN.split(",").map(o => o.trim());
      if (allowedOrigins.includes(origin)) return origin;
      return allowedOrigins[0];
    },
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"],
    allowHeaders: ["Content-Type", "Authorization", "x-return-url"],
    credentials: true,
  }),
);

app.on(["POST", "GET", "OPTIONS"], "/api/auth/*", (c) => auth.handler(c.req.raw));

app.get("/internal/caddy/ask", handleCaddyAsk);

app.post("/api/public/forms/:formId/submissions", async (c) => {
  const parsedFormId = FormIdSchema.safeParse(c.req.param("formId"));
  if (!parsedFormId.success) {
    return c.json({ error: "Invalid form id" }, 400);
  }

  const body = await c.req.json<{
    values?: Record<string, unknown>;
    pageUrl?: string;
  }>().catch(() => null);

  if (!body || !body.values || typeof body.values !== "object" || Array.isArray(body.values)) {
    return c.json({ error: "Invalid submission payload" }, 400);
  }

  const result = await createPublicFormSubmission({
    formId: parsedFormId.data,
    values: body.values,
    pageUrl: typeof body.pageUrl === "string" ? body.pageUrl : undefined,
  });

  if (result.status === "not_found") {
    return c.json({ error: "Form not found" }, 404);
  }

  if (result.status === "invalid") {
    return c.json({ error: "Invalid submission", fields: result.errors }, 400);
  }

  return c.json({ success: true, message: result.message });
});

app.get("/api/stripe/price", async (c) => {
  try {
    const interval = c.req.query("interval") || "month"
    const priceId = interval === "year"
      ? env.STRIPE_PRO_YEARLY_PRICE_ID
      : env.STRIPE_PRO_PRICE_ID

    const price = await stripe.prices.retrieve(priceId, {
      expand: ["product"],
    });
    return c.json({
      id: price.id,
      unitAmount: price.unit_amount,
      currency: price.currency,
      interval: price.recurring?.interval ?? null,
      productName: (price.product as Stripe.Product)?.name ?? "Pro",
    });
  } catch {
    return c.json({ error: "Failed to fetch price" }, 500);
  }
});

app.get("/api/stripe/subscription", async (c) => {
  const session = await auth.api.getSession({
    headers: c.req.raw.headers,
  });

  if (!session) {
    return c.json({ error: "Unauthorized" }, 401);
  }

  try {
    const userId = session.user.id as UserId;
    const customerId = await getStripeCustomerId(userId, session.user.stripeCustomerId);
    if (!customerId) return c.json(null);

    const subscriptions = await stripe.subscriptions.list({
      customer: customerId,
      status: "all",
      limit: 20,
    });

    const currentSubscription = getCurrentStripeSubscription(subscriptions.data);
    if (!currentSubscription) return c.json(null);

    await syncLocalSubscription(userId, customerId, currentSubscription);

    return c.json(serializeSubscription(customerId, currentSubscription));
  } catch (error) {
    console.error("Failed to fetch current Stripe subscription", error);
    return c.json({ error: "Failed to fetch current subscription" }, 500);
  }
});

app.post("/api/stripe/billing-portal", async (c) => {
  const session = await auth.api.getSession({
    headers: c.req.raw.headers,
  });

  if (!session) {
    return c.json({ error: "Unauthorized" }, 401);
  }

  try {
    const body: { returnUrl?: string } = await c.req.json<{ returnUrl?: string }>().catch(() => ({}));
    const userId = session.user.id as UserId;
    const customerId = await getStripeCustomerId(userId, session.user.stripeCustomerId);

    if (!customerId) {
      return c.json({ error: "Stripe customer not found" }, 400);
    }

    const portal = await stripe.billingPortal.sessions.create({
      customer: customerId,
      return_url: body.returnUrl || env.CORS_ORIGIN,
    });

    return c.json({ url: portal.url });
  } catch (error) {
    console.error("Failed to create Stripe billing portal session", error);
    return c.json({ error: "Failed to create billing portal session" }, 500);
  }
});

export const apiHandler = new OpenAPIHandler(appRouter, {
  plugins: [
    new OpenAPIReferencePlugin({
      schemaConverters: [new ZodToJsonSchemaConverter()],
    }),
  ],
  interceptors: [
    onError((error, options) => {
      console.error("OpenAPI error:", inspect(error, { depth: 8, colors: true }));
      console.error("OpenAPI error options:", inspect(options, { depth: 4, colors: true }));
    }),
  ],
});

export const rpcHandler = new RPCHandler(appRouter, {
  interceptors: [
    onError((error, options) => {
      console.error("RPC error:", inspect(error, { depth: 8, colors: true }));
      console.error("RPC error options:", inspect(options, { depth: 4, colors: true }));
    }),

  ],
});

app.use("/*", async (c, next) => {
  const context = await createContext({ context: c });

  const rpcResult = await rpcHandler.handle(c.req.raw, {
    prefix: "/rpc",
    context: context,
  });

  if (rpcResult.matched) {
    return c.newResponse(rpcResult.response.body, rpcResult.response);
  }

  const apiResult = await apiHandler.handle(c.req.raw, {
    prefix: "/api-reference",
    context: context,
  });

  if (apiResult.matched) {
    return c.newResponse(apiResult.response.body, apiResult.response);
  }

  await next();
});

app.get("/", (c) => {
  return c.text("OK");
});

// TODO: Implement WebSocket collab handler
// app.get("/collab/:pageId", upgradeWebSocket((c) => ({
//   onMessage(event, ws) { ... },
//   onClose() { ... },
// })))

export default {
  port: 3000,
  hostname: "0.0.0.0",
  fetch: app.fetch,
};
