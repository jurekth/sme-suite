import * as React from "react"
import {
  IconDashboard,
  IconFileDescription,
  IconWorld,
  IconBrowser,
  IconChartBar,
  IconPalette,
  IconForms,
  IconUsersGroup,
  IconSearch,
} from "@tabler/icons-react"
import { useParams } from "@tanstack/react-router"
import { NavMain } from "@/components/nav-main"
import { ProjectSwitcher } from "@/features/projects/components/project-switcher"
import { authClient } from "@/lib/auth-client"
import { Skeleton } from "../ui/skeleton"
import { useProject } from "@/hooks/use-project"
import { cn } from "@/lib/utils"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
} from "@/components/ui/sidebar"
import { NavFooter } from "./nav-footer"
import { Trans, useLingui } from "@lingui/react/macro"

function AppSidebarFrame({
  children,
  className,
  ...props
}: React.ComponentProps<typeof Sidebar>) {
  return (
    <>
      <div
        aria-hidden="true"
        className="hidden shrink-0 min-[1920px]:block min-[1920px]:w-[calc(var(--sidebar-width)+2rem)]"
      />
      <Sidebar
        {...props}
        collapsible="none"
        variant="floating"
        className={cn(
          "border-r border-neutral-200",
          "min-[1920px]:fixed min-[1920px]:left-4 min-[1920px]:top-4 min-[1920px]:z-30",
          "min-[1920px]:h-[calc(100svh-2rem)] min-[1920px]:overflow-hidden min-[1920px]:rounded-2xl",
          "min-[1920px]:border min-[1920px]:border-neutral-200 min-[1920px]:shadow-[0_24px_60px_rgba(15,23,42,0.14)]",
          className
        )}
      >
        {children}
      </Sidebar>
    </>
  )
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const { projectId } = useParams({ strict: false })
  const { data: session, isPending: isSessionPending } = authClient.useSession();
  const { isLoading: isProjectLoading } = useProject(projectId)
  const { t } = useLingui()

  const navMain = React.useMemo(() => {
    if (!projectId) return []
    const items = [
      {
        title: t`Overview`,
        url: `/project/${projectId}`,
        icon: IconDashboard,
        exact: true,
      },
      {
        title: t`Pages`,
        url: `/project/${projectId}/pages`,
        icon: IconBrowser,
      },
      {
        title: t`Analytics`,
        url: `/project/${projectId}/analytics`,
        icon: IconChartBar,
      },
      {
        title: t`Discoverability`,
        url: `/project/${projectId}/discoverability`,
        icon: IconSearch,
      },
      {
        title: t`Media`,
        url: `/project/${projectId}/media`,
        icon: IconWorld,
      },
      {
        title: t`Forms`,
        url: `/project/${projectId}/forms`,
        icon: IconForms,
      },
      {
        title: t`Contacts`,
        url: `/project/${projectId}/crm`,
        icon: IconUsersGroup,
      },
      {
        title: t`Blog`,
        url: `/project/${projectId}/blog`,
        icon: IconFileDescription,
      },
      {
        title: t`Branding`,
        url: `/project/${projectId}/branding`,
        icon: IconPalette,
      },
    ]

    return items
  }, [projectId, t])

  const isPending = isSessionPending || isProjectLoading

  if (isPending) {
    return (
      <AppSidebarFrame {...props}>
        <SidebarHeader>
          <Skeleton className="h-12 w-full" />
        </SidebarHeader>
        <SidebarContent className="p-4">
          <Skeleton className="h-8 w-full mb-2" />
          <Skeleton className="h-8 w-full mb-2" />
          <Skeleton className="h-8 w-full mb-2" />
        </SidebarContent>
      </AppSidebarFrame>
    );
  }

  return (
    <AppSidebarFrame {...props}>
      <SidebarHeader>
        <div className="flex items-center gap-2">
          <ProjectSwitcher />
        </div>
      </SidebarHeader>

      <SidebarContent>
        <NavMain items={navMain} />
      </SidebarContent>

      <SidebarFooter>
        {!session ? <p><Trans>invalid session</Trans></p> : <NavFooter user={session.user} />}
      </SidebarFooter>
    </AppSidebarFrame>
  )
}
