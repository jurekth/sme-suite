export interface BillingSubscription {
  id: string
  status: "active" | "trialing" | "canceled" | "incomplete" | "incomplete_expired" | "past_due" | "paused" | "unpaid"
  stripeSubscriptionId?: string | null
  periodEnd?: string | Date | null
  trialEnd?: string | Date | null
  cancelAtPeriodEnd?: boolean | null
}

const statusPriority: Record<BillingSubscription["status"], number> = {
  active: 5,
  trialing: 4,
  past_due: 3,
  unpaid: 2,
  paused: 1,
  incomplete: 0,
  incomplete_expired: 0,
  canceled: 0,
}

function toTimestamp(value?: string | Date | null): number {
  if (!value) return 0
  const timestamp = new Date(value).getTime()
  return Number.isFinite(timestamp) ? timestamp : 0
}

export function getCurrentSubscription(
  subscriptions: BillingSubscription[] | null | undefined,
): BillingSubscription | undefined {
  if (!subscriptions?.length) return undefined

  return [...subscriptions].sort((left, right) => {
    const statusDiff = statusPriority[right.status] - statusPriority[left.status]
    if (statusDiff !== 0) return statusDiff

    const periodEndDiff = toTimestamp(right.periodEnd) - toTimestamp(left.periodEnd)
    if (periodEndDiff !== 0) return periodEndDiff

    return toTimestamp(right.trialEnd) - toTimestamp(left.trialEnd)
  })[0]
}
