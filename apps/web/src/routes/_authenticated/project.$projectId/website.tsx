import { createFileRoute } from '@tanstack/react-router'
import { Trans } from '@lingui/react/macro'

export const Route = createFileRoute(
  '/_authenticated/project/$projectId/website',
)({
  component: RouteComponent,
})

function RouteComponent() {
  return <div><Trans>Hello "/_authenticated/project/$projectId/website"!</Trans></div>
}
