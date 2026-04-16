import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { useQuery, useMutation } from "@tanstack/react-query"
import { authClient } from "@/lib/auth-client"
import { env } from "@sme-suite/env/web"
import { Check, CreditCard, Sparkles, ExternalLink } from "lucide-react"
import { UpgradeDialog } from "@/features/billing/upgrade-dialog"
import { getCurrentSubscription, type BillingSubscription } from "@/features/billing/subscription-state"

interface PriceInfo {
  unitAmount: number | null
  currency: string
  interval: string | null
  productName: string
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
  return `${currencySymbol}${amount}`
}

function formatInterval(price: PriceInfo): string {
  if (!price.interval) return ""
  return `/${price.interval === "month" ? "mo" : price.interval === "year" ? "yr" : price.interval}`
}

export function BillingScreen({ hideHeader = false }: { hideHeader?: boolean }) {
    const { data: subscriptions, isLoading } = useQuery({
        queryKey: ["subscription", "list"],
        queryFn: () => authClient.subscription.list(),
    })

    const { data: priceInfo } = useQuery<PriceInfo>({
        queryKey: ["stripe", "price", "year"],
        queryFn: async () => {
            const res = await fetch(`${env.VITE_SERVER_URL}/api/stripe/price?interval=year`, { credentials: "include" })
            return res.json()
        },
        staleTime: 5 * 60 * 1000,
    })

    const portal = useMutation({
        mutationFn: () => authClient.subscription.billingPortal({
            returnUrl: window.location.origin,
        }),
        onSuccess: (data) => {
            if (data?.data?.url) window.location.href = data.data.url
        },
    })

    if (isLoading) {
        return (
            <div className="max-w-5xl mx-auto space-y-8">
                <Skeleton className="h-[200px] w-full rounded-xl" />
                <div className="grid md:grid-cols-2 gap-6">
                    <Skeleton className="h-[400px] w-full rounded-xl" />
                    <Skeleton className="h-[400px] w-full rounded-xl" />
                </div>
            </div>
        )
    }

    const activeSubscription = getCurrentSubscription(
        subscriptions?.data as BillingSubscription[] | undefined,
    )
    const hasActiveSubscription = !!activeSubscription
    const displayName = priceInfo?.productName || "Pro"
    const displayPrice = priceInfo ? formatPrice(priceInfo) : "$15"
    const displayInterval = priceInfo ? formatInterval(priceInfo) : "/mo"

    return (
        <div className={hideHeader ? "space-y-10 w-full" : "max-w-7xl mx-auto space-y-10"}>
            {!hideHeader && (
                <div className="space-y-4">
                    <h2 className="text-3xl font-bold tracking-tight">Billing & Plans</h2>
                    <p className="text-muted-foreground text-lg">
                        Manage your subscription and billing details.
                    </p>
                </div>
            )}

            {hasActiveSubscription ? (
                <Card className="border-primary/20 shadow-md">
                    <CardHeader className="pb-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <CardTitle className="text-xl flex items-center gap-2">
                                    <Sparkles className="h-5 w-5 text-primary" />
                                    Active Plan
                                </CardTitle>
                                <CardDescription className="mt-1.5">
                                    You are currently subscribed to a premium plan.
                                </CardDescription>
                            </div>
                            <Badge variant={activeSubscription!.status === "active" ? "default" : "secondary"} className="capitalize">
                                {activeSubscription!.status}
                            </Badge>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="grid gap-4 sm:grid-cols-2 p-4 bg-muted/40 rounded-lg border">
                            <div className="space-y-1">
                                <p className="text-sm font-medium text-muted-foreground">Current Period Ends</p>
                                <p className="font-semibold">
                                    {activeSubscription!.periodEnd
                                        ? new Date(activeSubscription!.periodEnd).toLocaleDateString()
                                        : "N/A"
                                    }
                                </p>
                            </div>
                            <div className="space-y-1">
                                <p className="text-sm font-medium text-muted-foreground">Renewal</p>
                                <p className="font-semibold">
                                    {activeSubscription!.cancelAtPeriodEnd ? "Cancels at period end" : "Auto-renews"}
                                </p>
                            </div>
                        </div>
                    </CardContent>
                    <CardFooter>
                        <Button
                            onClick={() => portal.mutate()}
                            disabled={portal.isPending}
                            className="w-full sm:w-auto"
                        >
                            <ExternalLink className="mr-2 h-4 w-4" />
                            {portal.isPending ? "Redirecting..." : "Manage Subscription & Billing"}
                        </Button>
                    </CardFooter>
                </Card>
            ) : (
                <Card className="bg-muted/40">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <CreditCard className="h-5 w-5 text-muted-foreground" />
                            Current Status
                        </CardTitle>
                        <CardDescription>
                            You are currently on the free tier. Upgrade to unlock premium features and increase your limits.
                        </CardDescription>
                    </CardHeader>
                </Card>
            )}

            {!hasActiveSubscription && (
                <div className="space-y-6">
                    <h3 className="text-2xl font-semibold">Available Plan</h3>

                    <Card className="relative flex flex-col shadow-sm transition-all hover:shadow-md w-full max-w-sm border-primary">
                        <CardHeader>
                            <CardTitle className="text-xl">{displayName}</CardTitle>
                            <CardDescription>For growing businesses.</CardDescription>
                            <div className="mt-4 flex items-baseline text-4xl font-extrabold">
                                {displayPrice}<span className="ml-1 text-xl font-medium text-muted-foreground">{displayInterval}</span>
                            </div>
                        </CardHeader>
                        <CardContent className="flex-1">
                            <ul className="space-y-3">
                                <li className="flex items-center gap-2">
                                    <Check className="h-4 w-4 text-primary" />
                                    <span className="text-sm">Unlimited Websites</span>
                                </li>
                                <li className="flex items-center gap-2">
                                    <Check className="h-4 w-4 text-primary" />
                                    <span className="text-sm">Custom Domains</span>
                                </li>
                                <li className="flex items-center gap-2">
                                    <Check className="h-4 w-4 text-primary" />
                                    <span className="text-sm">Basic Analytics</span>
                                </li>
                            </ul>
                        </CardContent>
                        <CardFooter>
                            <UpgradeDialog featureName="Billing settings">
                                {({ onClick, disabled }) => (
                                    <Button
                                        className="w-full"
                                        onClick={onClick}
                                        disabled={disabled}
                                    >
                                        Upgrade to {displayName}
                                    </Button>
                                )}
                            </UpgradeDialog>
                        </CardFooter>
                    </Card>
                </div>
            )}
        </div>
    )
}
