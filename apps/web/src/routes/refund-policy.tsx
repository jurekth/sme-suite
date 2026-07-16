import { createFileRoute } from "@tanstack/react-router"
import { Trans } from "@lingui/react/macro"

export const Route = createFileRoute("/refund-policy")({
  component: RefundPolicyPage,
})

function RefundPolicyPage() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="text-3xl font-bold tracking-tight"><Trans>Refund Policy</Trans></h1>
      <p className="mt-4 text-muted-foreground">
        <Trans>Your Refund Policy content goes here.</Trans>
      </p>
    </div>
  )
}