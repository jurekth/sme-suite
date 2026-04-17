import { createFileRoute } from "@tanstack/react-router"

export const Route = createFileRoute("/refund-policy")({
  component: RefundPolicyPage,
})

function RefundPolicyPage() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="text-3xl font-bold tracking-tight">Refund Policy</h1>
      <p className="mt-4 text-muted-foreground">
        Your Refund Policy content goes here.
      </p>
    </div>
  )
}