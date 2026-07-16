import { z } from "zod";

/**
 * Plan tiers. A project is "free" unless it has an active Pro subscription.
 * This module is the single source of truth for what each plan unlocks and is
 * intentionally framework-agnostic (no React, no Stripe, no DB imports) so it
 * can be used on both the server (enforcement) and the client (gating).
 */
export const PlanIdSchema = z.enum(["free", "pro"]);
export type PlanId = z.infer<typeof PlanIdSchema>;

export interface Entitlements {
  /** Number of members that can be added in addition to the owner. */
  maxMembers: number;
  /** Connect a custom domain (free projects use the subdomain only). */
  customDomain: boolean;
  /** AI-powered assistant and image generation. */
  ai: boolean;
  /** Total media storage per project in megabytes. */
  maxStorageMb: number;
}

/**
 * Default Free vs Pro matrix. This is a starting point — tune the numbers/flags
 * here as the product offering is finalized; nothing else needs to change.
 */
export const PLAN_ENTITLEMENTS: Record<PlanId, Entitlements> = {
  free: {
    maxMembers: 0,
    customDomain: false,
    ai: false,
    maxStorageMb: 50,
  },
  pro: {
    maxMembers: 32,
    customDomain: true,
    ai: true,
    maxStorageMb: 2000,
  },
};

export function getEntitlements(planId: PlanId): Entitlements {
  return PLAN_ENTITLEMENTS[planId];
}

/** Stripe-style statuses that count as an active (paid) plan. */
const ACTIVE_PLAN_STATUSES = new Set(["active", "trialing"]);

/** Plan names (Stripe price/plan names) that map to the Pro tier. */
const PRO_PLAN_NAMES = new Set(["pro", "pro_yearly"]);

export interface PlanResolvable {
  plan?: string | null;
  status?: string | null;
}

/**
 * Resolve a project's plan from its (local) subscription row. Returns "pro"
 * only when there is an active/trialing subscription on a Pro plan; otherwise
 * "free". Accepts null/undefined (no subscription) and returns "free".
 */
export function resolvePlanId(subscription: PlanResolvable | null | undefined): PlanId {
  if (!subscription?.plan || !subscription.status) return "free";
  if (!ACTIVE_PLAN_STATUSES.has(subscription.status)) return "free";
  return PRO_PLAN_NAMES.has(subscription.plan) ? "pro" : "free";
}
