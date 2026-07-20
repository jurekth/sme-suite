import { AppSidebar } from '@/components/sidebar/app-sidebar'
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar'
import { ProjectSettings } from '@/features/settings/components/project-settings'
import { AccountSettings } from '@/features/account-settings'
import { orpc } from '@/utils/orpc'
import { createFileRoute, Outlet, useLocation } from '@tanstack/react-router'
import { Trans } from '@lingui/react/macro'

export const Route = createFileRoute('/_authenticated/project/$projectId')({
  component: RouteComponent,
  notFoundComponent: WorkInProgress,
  loader: ({ context: { queryClient }, params: { projectId } }) => {
    return queryClient.ensureQueryData(
      orpc.project.getOne.queryOptions({
        input: { id: projectId }
      })
    )
  },
})

function WorkInProgress() {
  return (
    <div className="flex h-full flex-col items-center justify-center p-4 text-center">
      <h2 className="text-2xl font-bold"><Trans>Work in Progress</Trans></h2>
      <p className="text-muted-foreground mt-2">
        <Trans>This feature is currently under development.</Trans>
      </p>
    </div>
  )
}

function RouteComponent() {
  const location = useLocation()
  const isPreviewRoute =
    location.pathname.includes('/preview') &&
    !location.pathname.includes('/preview-builder')

  if (isPreviewRoute) {
    return <Outlet />
  }

  return <SidebarProvider
    style={
      {
        "--sidebar-width": "calc(var(--spacing) * 72)",
        "--header-height": "calc(var(--spacing) * 14)",
      } as React.CSSProperties
    }
  >
    <AppSidebar variant="sidebar"></AppSidebar>
    <SidebarInset>
      <Outlet />
    </SidebarInset>
    <ProjectSettings />
    <AccountSettings />

  </SidebarProvider>
}
