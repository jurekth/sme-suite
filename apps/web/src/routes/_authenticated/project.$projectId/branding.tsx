import { createFileRoute } from "@tanstack/react-router"

import { SiteWrapper } from "@/components/site-wrapper"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { useProject } from "@/hooks/use-project"
import { Trans } from "@lingui/react/macro"

export const Route = createFileRoute("/_authenticated/project/$projectId/branding")({
  component: BrandingPage,
})


function BrandingPage() {
  useProject()


  return (
    <SiteWrapper title="Branding">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 p-6">
        <section className="overflow-hidden rounded-[2rem] border border-border bg-[linear-gradient(135deg,#fff_0%,#f7f7f2_48%,#f3f0ea_100%)]">
          <Card>
            <CardHeader>
              <CardTitle><Trans>Branding</Trans></CardTitle>
              <CardDescription>
                <Trans>Customize your brand's colors, typography, and button styles.</Trans>
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Separator />
            </CardContent>
          </Card>
        </section>
      </div>
    </SiteWrapper>
  )
}