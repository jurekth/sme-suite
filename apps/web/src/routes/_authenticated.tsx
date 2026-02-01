import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar'
import { AppSidebar } from '@/components/sidebar/app-sidebar'
import { createFileRoute, Outlet, redirect } from '@tanstack/react-router'
import { authClient } from '@/lib/auth-client'
import { OnboardingFlow } from '@/features/onboarding/onboarding-flow'
import { useQuery } from '@tanstack/react-query'

export const Route = createFileRoute('/_authenticated')({
  component: RouteComponent,
  beforeLoad: async ({ location }) => {
    const session = await authClient.getSession()
    if (!session.data) {
      throw redirect({ to: "/login" })
    }
  }
})

function RouteComponent() {
  const { orpc } = Route.useRouteContext();
  const projects = useQuery(orpc.project.getAll.queryOptions());

  if (projects.isPending) {
    return null
  }

  if (!projects.data || projects.data.length === 0) {
    return <OnboardingFlow />
  }

  return (

    <Outlet />

  )
}

