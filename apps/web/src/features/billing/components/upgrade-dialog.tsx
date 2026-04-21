import { useState, type ReactNode } from "react"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { useParams } from "@tanstack/react-router"
import { Loader2 } from "lucide-react"
import { EmbeddedCheckout, EmbeddedCheckoutProvider } from "@stripe/react-stripe-js"
import { loadStripe } from "@stripe/stripe-js"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog"
import { authClient } from "@/lib/auth-client"
import { env } from "@sme-suite/env/web"
import {
  createBillingPortalSession,
  fetchCurrentSubscription,
} from "@/features/billing/lib/subscription-state"

const stripePromise = loadStripe(env.VITE_STRIPE_PUBLISHABLE_KEY!)

interface PriceInfo {
  unitAmount: number | null
  currency: string
  interval: string | null
  productName: string
}

interface UpgradeDialogTriggerState {
  disabled: boolean
  isLoading: boolean
  isSubscribed: boolean
  onClick: () => void
}

interface UpgradeDialogProps {
  featureName?: string
  hideWhenSubscribed?: boolean
  onSubscribedClick?: () => void
  children: (state: UpgradeDialogTriggerState) => ReactNode
}

function formatPrice(price: PriceInfo): string {
  if (price.unitAmount == null) return "—"
  const amount = price.unitAmount / 100
  const currencySymbol = (() => {
    switch (price.currency.toLowerCase()) {
      case "usd": return "$"
      case "eur": return "€"
      case "gbp": return "£"
      default: return `${price.currency.toUpperCase()} `
    }
  })()
  const suffix = price.interval === "year" ? "/yr" : price.interval === "month" ? "/mo" : price.interval ? `/${price.interval}` : ""
  return `${currencySymbol}${amount}${suffix}`
}

export function UpgradeDialog({
  hideWhenSubscribed = false,
  onSubscribedClick,
  children,
}: UpgradeDialogProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [clientSecret, setClientSecret] = useState<string | null>(null)
  const [checkoutSessionId, setCheckoutSessionId] = useState<string | null>(null)
  const [fetchingSession, setFetchingSession] = useState(false)
  const [billingInterval, setBillingInterval] = useState<"month" | "year">("year")

  const { projectId } = useParams({ strict: false })
  const queryClient = useQueryClient()

  const successUrl = projectId
    ? `${window.location.origin}/project/${projectId}/success`
    : `${window.location.origin}/success`

  const { data: currentSubscription, isLoading: isSubLoading } = useQuery({
    queryKey: ["stripe", "subscription"],
    queryFn: fetchCurrentSubscription,
  })

  const { data: monthlyPrice } = useQuery<PriceInfo>({
    queryKey: ["stripe", "price", "month"],
    queryFn: async () => {
      const res = await fetch(`${env.VITE_SERVER_URL}/api/stripe/price?interval=month`, { credentials: "include" })
      return res.json()
    },
    staleTime: 5 * 60 * 1000,
  })

  const { data: yearlyPrice } = useQuery<PriceInfo>({
    queryKey: ["stripe", "price", "year"],
    queryFn: async () => {
      const res = await fetch(`${env.VITE_SERVER_URL}/api/stripe/price?interval=year`, { credentials: "include" })
      return res.json()
    },
    staleTime: 5 * 60 * 1000,
  })

  const isSubscribed = !!currentSubscription

  if (hideWhenSubscribed && isSubscribed) {
    return null
  }

  function handleClose() {
    setIsOpen(false)
    setClientSecret(null)
    setCheckoutSessionId(null)
    setBillingInterval("year")
  }

  async function syncSubscription(sessionId: string) {
    const url = new URL(`${env.VITE_SERVER_URL}/api/auth/subscription/success`)
    url.searchParams.set("callbackURL", successUrl)
    url.searchParams.set("checkoutSessionId", sessionId)

    await fetch(url.toString(), {
      credentials: "include",
      redirect: "manual",
    })
  }

  async function handleUpgrade() {
    if (isSubscribed) {
      try {
        const portal = await createBillingPortalSession(window.location.origin)
        if (portal.url) {
          window.location.href = portal.url
        }
      } catch (err) {
        console.error("Failed to open billing portal", err)
      }
      return
    }

    setFetchingSession(true)
    try {
      const latestSubscription = await fetchCurrentSubscription()
      if (latestSubscription) {
        const portal = await createBillingPortalSession(window.location.origin)
        if (portal.url) {
          window.location.href = portal.url
        }
        return
      }

      const res = await authClient.subscription.upgrade({
        plan: billingInterval === "year" ? "pro_yearly" : "pro",
        successUrl,
        cancelUrl: window.location.origin,
        disableRedirect: true,
      }, {
        headers: {
          "x-return-url": successUrl,
        },
      })
      if (res.error) {
        console.error("Upgrade error:", JSON.stringify(res.error, null, 2))
        return
      }
      const nextClientSecret = (res.data as { client_secret?: string | null })?.client_secret
      const nextSessionId = (res.data as { id?: string | null })?.id

      if (nextClientSecret && nextSessionId) {
        setCheckoutSessionId(nextSessionId)
        setClientSecret(nextClientSecret)
        return
      }
      console.error("Missing embedded checkout session data:", JSON.stringify(res.data, null, 2))
    } catch (err) {
      console.error("Failed to create checkout session", err)
    } finally {
      setFetchingSession(false)
    }
  }

  function handleTriggerClick() {
    if (isSubscribed) {
      onSubscribedClick?.()
      return
    }
    setIsOpen(true)
  }

  async function handleCheckoutComplete() {
    if (!checkoutSessionId) {
      console.error("Missing checkout session id after embedded checkout completion")
      return
    }

    try {
      await syncSubscription(checkoutSessionId)
    } catch (err) {
      console.error("Failed to sync subscription after checkout", err)
    } finally {
      await queryClient.invalidateQueries({ queryKey: ["stripe", "subscription"] })
      await queryClient.invalidateQueries({ queryKey: ["subscription", "list"] })
      handleClose()
      window.location.href = successUrl
    }
  }

  const priceInfo = billingInterval === "year" ? yearlyPrice : monthlyPrice
  const displayPrice = priceInfo ? formatPrice(priceInfo) : "—"
  const displayName = priceInfo?.productName || "Pro"

  return (
    <>
      {children({
        disabled: isSubLoading,
        isLoading: isSubLoading,
        isSubscribed,
        onClick: handleTriggerClick,
      })}

      <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
        <DialogContent
          showCloseButton={false}
          className="z-[90] max-h-[calc(100dvh-2rem)] w-full max-w-[calc(100%-2rem)] overflow-hidden rounded-3xl border-0 bg-white p-0 text-black/80 shadow-lg sm:max-w-[840px] md:max-h-[85dvh]"
        >
          <div className="sr-only">
            <DialogTitle>Upgrade plan</DialogTitle>
            <DialogDescription>Grow your business with an upgraded plan</DialogDescription>
          </div>

          {clientSecret ? (
            <div className="min-h-[500px] w-full overflow-auto p-4 pt-10">
              <EmbeddedCheckoutProvider
                stripe={stripePromise}
                options={{ clientSecret, onComplete: handleCheckoutComplete }}
              >
                <EmbeddedCheckout />
              </EmbeddedCheckoutProvider>
            </div>
          ) : (
            <div
              data-vaul-no-drag="true"
              className="flex max-h-[calc(100dvh-2rem)] flex-col overflow-y-auto overscroll-contain md:max-h-none md:flex-row md:overflow-visible"
            >
              <section className="flex flex-col justify-between gap-6 p-6 pb-4 md:w-[400px] md:p-12 md:pb-6">
                <div className="flex flex-col gap-6">
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 92 33"
                    className="h-8 w-[92px] fill-none stroke-black stroke-[2.7]"
                  >
                    <path d="M13 11.5 5.5 9.5M13 11.5l7.8-4.5M13 11.5 10.5 24M13 11.5l3.5 12.5M13 11.5 14.5 4" />
                    <path d="M46 11 38.5 8.5M46 11l7.6-4.8M46 11 42.8 24.5M46 11l4 13M46 11 46.8 3.2" />
                    <path d="M75 15.5 68 14M75 15.5l6.7-3.2M75 15.5 72.2 25M75 15.5l5.5 8M75 15.5l2-7" />
                  </svg>

                  <p className="text-2xl/8 font-semibold text-black/80">
                    Everything you need to build your business.
                  </p>
                </div>

                <div className="flex flex-col gap-3">
                  <div className="flex items-center gap-2">
                    <div className="flex gap-0.5 text-[20px] leading-none text-[#00b67a]" aria-hidden="true">
                      <span>★</span>
                      <span>★</span>
                      <span>★</span>
                      <span>★</span>
                      <span>★</span>
                    </div>
                    <span className="text-xs font-medium text-black/55">4.8 Stars on Trustpilot</span>
                  </div>
                  <span className="text-xs font-medium text-black/55">
                    Over 3m businesses built on Durable
                  </span>
                </div>
              </section>

              <section className="flex flex-1 flex-col gap-4 p-4 md:py-4 md:pl-0 md:pr-4">
                <div className="overflow-hidden rounded-2xl bg-black/3">
                  <div className="flex w-full items-center justify-between px-8 py-4">
                    <div className="flex items-center gap-2">
                      <span className="text-xl/8 font-semibold text-black/80">{displayName}</span>
                    </div>
                    <span className="text-xl/8 font-medium text-black/80">{displayPrice}</span>
                  </div>

                  <div className="px-8 pb-8">
                    <div className="flex items-center gap-3">
                      <div className="flex h-[26px] w-[148px] items-center rounded-full bg-black/5 p-[2px] text-[13px] font-semibold text-black/50">
                        <button
                          type="button"
                          onClick={() => setBillingInterval("year")}
                          className={`h-[22px] w-[68px] rounded-full text-center leading-[22px] transition-all ${billingInterval === "year" ? "bg-white text-black/80 shadow-[0_1px_2px_rgba(0,0,0,0.04)]" : ""}`}
                        >
                          Yearly
                        </button>
                        <button
                          type="button"
                          onClick={() => setBillingInterval("month")}
                          className={`h-[22px] w-[74px] rounded-full text-center leading-[22px] transition-all ${billingInterval === "month" ? "bg-white text-black/80 shadow-[0_1px_2px_rgba(0,0,0,0.04)]" : ""}`}
                        >
                          Monthly
                        </button>
                      </div>
                      {billingInterval === "year" && (
                        <span className="text-[13px] font-semibold text-[#00b67a]">Save 15%</span>
                      )}
                    </div>

                    <div className="my-6 h-px bg-black/8" />

                    <div className="flex flex-col gap-3">
                      <div className="flex gap-3">
                        <span className="mt-0.5 size-5 shrink-0 text-black/80">✓</span>
                        <div className="flex flex-col">
                          <span className="text-sm font-medium text-black/80">Unlimited Websites</span>
                          <span className="text-sm text-black/55">Create and manage unlimited business sites</span>
                        </div>
                      </div>
                      <div className="flex gap-3">
                        <span className="mt-0.5 size-5 shrink-0 text-black/80">✓</span>
                        <div className="flex flex-col">
                          <span className="text-sm font-medium text-black/80">Custom Domains</span>
                          <span className="text-sm text-black/55">Connect your own domain name</span>
                        </div>
                      </div>
                      <div className="flex gap-3">
                        <span className="mt-0.5 size-5 shrink-0 text-black/80">✓</span>
                        <div className="flex flex-col">
                          <span className="text-sm font-medium text-black/80">Basic Analytics</span>
                          <span className="text-sm text-black/55">Privacy-friendly visitor insights</span>
                        </div>
                      </div>
                      <div className="flex gap-3">
                        <span className="mt-0.5 size-5 shrink-0 text-black/80">✓</span>
                        <div className="flex flex-col">
                          <span className="text-sm font-medium text-black/80">SEO Tools</span>
                          <span className="text-sm text-black/55">Built-in meta tags, sitemaps & search visibility</span>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleUpgrade}
                      disabled={fetchingSession}
                      className="mt-8 flex w-full items-center justify-center gap-2 rounded-2xl bg-[#6857D4] px-4 py-3 font-medium text-white shadow-[0px_4px_4px_0px_rgba(0,0,0,0.05)] transition-[background,color,box-shadow] hover:bg-[#503fc2] hover:text-white disabled:pointer-events-none disabled:opacity-50"
                    >
                      {fetchingSession && <Loader2 className="h-4 w-4 animate-spin" />}
                      {fetchingSession ? "Loading..." : isSubscribed ? "Manage Subscription" : "Upgrade"}
                    </button>
                  </div>
                </div>
              </section>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
