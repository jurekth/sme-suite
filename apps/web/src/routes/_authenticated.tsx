import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar'
import { AppSidebar } from '@/components/sidebar/app-sidebar'
import { createFileRoute, Outlet, redirect } from '@tanstack/react-router'
import { OnboardingFlow } from '@/features/onboarding/components/onboarding-flow'
import { useQuery } from '@tanstack/react-query'
import { getCachedSession } from '@/lib/session-cache'
import Loader from '@/components/loader'

export const Route = createFileRoute('/_authenticated')({
  component: RouteComponent,
  beforeLoad: async ({ context }) => {
    const session = await getCachedSession(context.queryClient)
    if (!session) {
      throw redirect({ to: "/login" })
    }
  }
})

function RouteComponent() {
  const { orpc } = Route.useRouteContext();
  const projects = useQuery(orpc.project.getAll.queryOptions());

  if (projects.isPending) {
    return <Loader />
  }

  if (!projects.data || projects.data.length === 0) {
    return <OnboardingFlow />
  }

  return (

    <Outlet />

  )
}
