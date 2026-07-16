import { Link } from "@tanstack/react-router"
import { Button } from "@/components/ui/button"
import { Trans } from "@lingui/react/macro"

export function NotFound() {
  return (
    <div className="flex h-screen w-full flex-col items-center justify-center gap-4 bg-background">
      <div className="flex flex-col items-center gap-2 text-center">
        <h1 className="text-7xl font-bold tracking-tighter sm:text-9xl">404</h1>
        <h2 className="text-2xl font-semibold tracking-tight"><Trans>Page not found</Trans></h2>
        <p className="text-muted-foreground">
          <Trans>Sorry, we couldn't find the page you're looking for.</Trans>
        </p>
      </div>
      <Button asChild variant="outline">
        <Link to="/"><Trans>Go back home</Trans></Link>
      </Button>
    </div>
  )
}