import { AppSidebar } from '@/components/sidebar/app-sidebar'
import { SidebarProvider } from '@/components/ui/sidebar'
import { createFileRoute, Outlet } from '@tanstack/react-router'

export const Route = createFileRoute('/_authenticated/site/$siteId')({
  component: RouteComponent,
})

function RouteComponent() {
  return <SidebarProvider>
    <AppSidebar></AppSidebar>
    <Outlet />
  </SidebarProvider>
}
