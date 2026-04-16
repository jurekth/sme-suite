import { env } from "@sme-suite/env/web"

export interface BillingSubscription {
  id: string
  plan: string
  status: "active" | "trialing" | "canceled" | "incomplete" | "incomplete_expired" | "past_due" | "paused" | "unpaid"
  stripeCustomerId?: string | null
  stripeSubscriptionId?: string | null
  periodStart?: string | null
  periodEnd?: string | null
  trialStart?: string | null
  trialEnd?: string | null
  cancelAtPeriodEnd?: boolean | null
  cancelAt?: string | null
  canceledAt?: string | null
  endedAt?: string | null
  billingInterval?: "day" | "week" | "month" | "year" | null
  productName?: string | null
  priceId?: string | null
}

export async function fetchCurrentSubscription(): Promise<BillingSubscription | null> {
  const res = await fetch(`${env.VITE_SERVER_URL}/api/stripe/subscription`, {
    credentials: "include",
  })

  if (!res.ok) {
    throw new Error("Failed to fetch current subscription")
  }

  return res.json()
}

export async function createBillingPortalSession(returnUrl: string): Promise<{ url: string }> {
  const res = await fetch(`${env.VITE_SERVER_URL}/api/stripe/billing-portal`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ returnUrl }),
  })

  if (!res.ok) {
    throw new Error("Failed to create billing portal session")
  }

  return res.json()
}
