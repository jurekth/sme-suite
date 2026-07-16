import { createFileRoute } from "@tanstack/react-router"
import { Trans } from "@lingui/react/macro"

export const Route = createFileRoute("/terms-of-service")({
  component: TermsOfServicePage,
})

function TermsOfServicePage() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="text-3xl font-bold tracking-tight"><Trans>Terms of Service</Trans></h1>
      <p className="mt-4 text-muted-foreground">
        <Trans>Your Terms of Service content goes here.</Trans>
      </p>
    </div>
  )
}