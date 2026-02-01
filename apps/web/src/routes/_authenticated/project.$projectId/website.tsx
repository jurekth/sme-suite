import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute(
  '/_authenticated/project/$projectId/website',
)({
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Hello "/_authenticated/project/$projectId/website"!</div>
}
