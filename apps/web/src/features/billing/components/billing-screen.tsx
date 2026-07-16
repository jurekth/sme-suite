import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { useQuery, useMutation } from "@tanstack/react-query"
import { Check, CreditCard, ExternalLink, Sparkles } from "lucide-react"
import { Trans, useLingui } from "@lingui/react/macro"
import { UpgradeDialog } from "@/features/billing/components/upgrade-dialog"
import { createBillingPortalSession, fetchCurrentSubscription } from "@/features/billing/lib/subscription-state"

export function BillingScreen({ hideHeader = false }: { hideHeader?: boolean }) {
    const { t } = useLingui()
    const { data: activeSubscription, isLoading } = useQuery({
        queryKey: ["stripe", "subscription"],
        queryFn: fetchCurrentSubscription,
    })

    const portal = useMutation({
        mutationFn: () => createBillingPortalSession(window.location.origin),
        onSuccess: (data) => {
            if (data?.url) window.location.href = data.url
        },
    })

    if (isLoading) {
        return <Skeleton className="h-[120px] w-full rounded-xl" />
    }

    const hasActiveSubscription = !!activeSubscription

    return (
        <div className={hideHeader ? "w-full space-y-4" : "max-w-5xl mx-auto space-y-8"}>
            {!hideHeader && (
                <div className="space-y-1">
                    <h2 className="text-2xl font-bold tracking-tight"><Trans>Billing & Plans</Trans></h2>
                    <p className="text-sm text-muted-foreground">
                        <Trans>Manage your subscription and billing details.</Trans>
                    </p>
                </div>
            )}

            <Card>
                <CardHeader className="pb-3">
                    <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-muted">
                            {hasActiveSubscription ? (
                                <Sparkles className="h-4 w-4 text-primary" />
                            ) : (
                                <CreditCard className="h-4 w-4 text-muted-foreground" />
                            )}
                        </div>
                        <div className="flex-1">
                            <CardTitle className="text-sm">
                                {hasActiveSubscription
                                    ? activeSubscription!.productName || t`Pro Plan`
                                    : t`Free Plan`}
                            </CardTitle>
                            <CardDescription className="text-xs">
                                {hasActiveSubscription
                                    ? (activeSubscription!.cancelAtPeriodEnd
                                        ? <Trans>Renews — cancels at period end</Trans>
                                        : <Trans>Renews automatically</Trans>)
                                    : <Trans>Upgrade to unlock premium features</Trans>}
                            </CardDescription>
                        </div>
                        {hasActiveSubscription && (
                            <Badge variant={activeSubscription!.status === "active" ? "default" : "secondary"} className="capitalize text-xs">
                                {activeSubscription!.status}
                            </Badge>
                        )}
                    </div>
                </CardHeader>
                {hasActiveSubscription ? (
                    <CardContent className="pt-0">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => portal.mutate()}
                            disabled={portal.isPending}
                        >
                            <ExternalLink className="mr-2 h-3.5 w-3.5" />
                            {portal.isPending ? <Trans>Redirecting...</Trans> : <Trans>Manage Billing</Trans>}
                        </Button>
                    </CardContent>
                ) : (
                    <CardContent className="pt-0">
                        <UpgradeDialog featureName="Billing settings">
                            {({ onClick, disabled }) => (
                                <Button size="sm" onClick={onClick} disabled={disabled}>
                                    <Check className="mr-2 h-3.5 w-3.5" />
                                    <Trans>Upgrade to Pro</Trans>
                                </Button>
                            )}
                        </UpgradeDialog>
                    </CardContent>
                )}
            </Card>
        </div>
    )
}