import { createFileRoute } from "@tanstack/react-router"

export const Route = createFileRoute("/terms-of-service")({
  component: TermsOfServicePage,
})

function TermsOfServicePage() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="text-3xl font-bold tracking-tight">Terms of Service</h1>
      <p className="mt-4 text-muted-foreground">
        Your Terms of Service content goes here.
      </p>
    </div>
  )
}