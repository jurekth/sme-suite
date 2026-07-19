import { SiteWrapper } from "@/components/site-wrapper"
import { DiscoverabilityScreen } from "@f/discoverability/components/discoverability-screen"
import { useLingui } from "@lingui/react/macro"
import { createFileRoute } from "@tanstack/react-router"

export const Route = createFileRoute(
  "/_authenticated/project/$projectId/discoverability",
)({
  component: DiscoverabilityRoute,
})

function DiscoverabilityRoute() {
  const { t } = useLingui()

  return (
    <SiteWrapper title={t`Discoverability`}>
      <DiscoverabilityScreen />
    </SiteWrapper>
  )
}
