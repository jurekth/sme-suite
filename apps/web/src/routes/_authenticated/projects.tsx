import { useQuery } from '@tanstack/react-query'
import { createFileRoute, Navigate } from '@tanstack/react-router'

export const Route = createFileRoute('/_authenticated/projects')({
  component: RouteComponent,
})

function RouteComponent() {
  const { orpc } = Route.useRouteContext();

  const projects = useQuery(orpc.project.getAll.queryOptions());

  if (projects.data && projects.data.length > 0) {
    return <Navigate to="/project/$projectId" params={{ projectId: String(projects.data[0]!.id) }} />
  }

  // This should theoretically not be reached due to the parent route's onboarding check,
  // but if it is, it means no projects exist or data is loading.
  return null
}
