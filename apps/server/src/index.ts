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
import { mountBullBoard } from "./bull-board";
import { createPublicFormSubmission } from "./form";
import { trackEvent as trackAnalyticsEvent } from "@sme-suite/analytics";
import { rateLimitMiddleware, clientIp } from "./rate-limit";
import {
  createAnalyticsChallenge,
  consumeAnalyticsCapToken,
  isCapEnabled,
  validateAnalyticsChallenge,
} from "./cap";

console.log("[boot] process.env.CAP_SECRET set:", Boolean(process.env.CAP_SECRET));
console.log("[boot] env.CAP_SECRET set:", Boolean(env.CAP_SECRET));

const stripe = new Stripe(env.STRIPE_SECRET_KEY, {
  apiVersion: "2026-04-22.dahlia",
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

  // The better-auth Stripe plugin owns `referenceId` (scoped to the project via
  // `client_reference_id` at checkout). This manual sync only keeps the row's
  // status/period fields fresh for the billing-tab display — it must never
  // overwrite `referenceId`, otherwise the project-scoped row that
  // `getProjectPlan` reads gets clobbered with the user id.
  const payload = {
    plan,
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

  // Fallback for a Stripe subscription with no better-auth-created row: create
  // one scoped to the user (legacy compatibility).
  await db.insert(subscriptionTable).values({
    id: randomUUID(),
    referenceId: userId,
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
      if (
        c.req.path.startsWith("/api/public/forms/") ||
        c.req.path.startsWith("/api/public/analytics/")
      ) {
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

// Brute-force protection for auth endpoints (login, signup, password reset).
app.use("/api/auth/*", rateLimitMiddleware({
  keyFn: (c) => `auth:${clientIp(c)}`,
  max: 20,
  windowMs: 60_000,
  message: "Too many authentication attempts. Please try again later.",
}));

app.on(["POST", "GET", "OPTIONS"], "/api/auth/*", (c) => auth.handler(c.req.raw));

app.get("/internal/caddy/ask", handleCaddyAsk);

// Bull Board queue dashboard (basic-auth gated, only if BULLBOARD_PASSWORD set).
mountBullBoard(app);

app.use("/api/public/forms/*", rateLimitMiddleware({
  keyFn: (c) => `form-submit:${clientIp(c)}`,
  max: 10,
  windowMs: 60_000,
  message: "Too many form submissions. Please slow down.",
}));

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

app.use("/api/public/analytics/*", rateLimitMiddleware({
  keyFn: (c) => `analytics-track:${clientIp(c)}`,
  max: 60,
  windowMs: 60_000,
  message: "Too many analytics events. Please slow down.",
}));

app.post("/api/public/analytics/cap/challenge", async (c) => {
  if (!isCapEnabled()) {
    return c.json({ error: "Cap validation is not configured" }, 503);
  }
  try {
    const challenge = await createAnalyticsChallenge();
    return c.json(challenge);
  } catch (error) {
    console.error("Failed to create Cap challenge:", error);
    return c.json({ error: "Failed to create challenge" }, 500);
  }
});

app.post("/api/public/analytics/cap/redeem", async (c) => {
  if (!isCapEnabled()) {
    return c.json({ error: "Cap validation is not configured" }, 503);
  }
  const body = await c.req.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return c.json({ error: "Invalid payload" }, 400);
  }
  try {
    const result = await validateAnalyticsChallenge(body);
    if (!result.success) {
      return c.json({ success: false, error: result.reason }, 403);
    }
    return c.json({
      success: true,
      token: result.token,
      expires: result.expires,
    });
  } catch (error) {
    console.error("Cap redeem error:", error);
    return c.json({ error: "Failed to validate challenge" }, 500);
  }
});

app.post("/api/public/analytics/track", async (c) => {
  const body = await c.req.json<{
    projectId?: string;
    sessionId?: string;
    eventType?: string;
    eventName?: string;
    url?: string;
    referrer?: string;
    userAgent?: string;
    deviceType?: string;
    countryCode?: string;
    browser?: string;
    os?: string;
    capToken?: string;
  }>().catch(() => null);

  if (!body || typeof body !== "object") {
    return c.json({ error: "Invalid payload" }, 400);
  }

  if (!body.projectId || !body.sessionId || !body.eventType || !body.url) {
    return c.json({ error: "Missing required fields" }, 400);
  }

  if (!isCapEnabled()) {
    return c.json(
      { error: "Analytics tracking is not configured" },
      503,
    );
  }

  if (!body.capToken || typeof body.capToken !== "string") {
    return c.json({ error: "Missing Cap token" }, 403);
  }

  const valid = await consumeAnalyticsCapToken(body.capToken);
  if (!valid) {
    return c.json({ error: "Cap token expired or invalid" }, 403);
  }

  const userAgent = body.userAgent || c.req.header("user-agent") || undefined;
  const cfCountry = c.req.header("CF-IPCountry") || "";
  const countryCode = cfCountry || body.countryCode || "DE";

  try {
    await trackAnalyticsEvent({
      projectId: body.projectId,
      sessionId: body.sessionId,
      eventType: body.eventType,
      eventName: body.eventName,
      url: body.url,
      referrer: body.referrer,
      userAgent,
      deviceType: body.deviceType,
      countryCode,
      browser: body.browser,
      os: body.os,
    });
    return c.json({ success: true });
  } catch (error) {
    console.error("Public analytics track error:", error);
    return c.json({ error: "Failed to track event" }, 500);
  }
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
