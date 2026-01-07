import { AppSidebar } from '@/components/sidebar/app-sidebar'
import { SidebarProvider } from '@/components/ui/sidebar'
import { createFileRoute, Outlet, redirect } from '@tanstack/react-router'
import { authClient } from '@/lib/auth-client'

export const Route = createFileRoute('/_authenticated')({
  component: RouteComponent,
  beforeLoad: async ({ location }) => {
    const session = await authClient.getSession()
    /*if (!session.data) {
      throw redirect({ to: "/login" })
    }*/
  }
})

function RouteComponent() {


  return <Outlet/>
}
