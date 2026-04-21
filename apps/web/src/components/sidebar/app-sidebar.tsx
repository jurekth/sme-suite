import * as React from "react"
import {
  IconDashboard,
  IconFileDescription,
  IconWorld,
  IconBrowser,
  IconChartBar,
  IconPalette
} from "@tabler/icons-react"
import { useParams } from "@tanstack/react-router"

import { NavMain } from "@/components/nav-main"
import { ProjectSwitcher } from "@/features/projects/components/project-switcher"
import { authClient } from "@/lib/auth-client"
import { Skeleton } from "../ui/skeleton"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@/components/ui/sidebar"
import { NavFooter } from "./nav-footer"

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const { projectId } = useParams({ strict: false })
  const { data: session, isPending } = authClient.useSession();

  const navMain = React.useMemo(() => [
    {
      title: "Overview",
      url: `/project/${projectId}`,
      icon: IconDashboard,
      exact: true,
    },
    {
      title: "Pages",
      url: `/project/${projectId}/pages`,
      icon: IconBrowser,
    },
    {
      title: "Analytics",
      url: `/project/${projectId}/analytics`,
      icon: IconChartBar,
    },
    {
      title: "Media",
      url: `/project/${projectId}/media`,
      icon: IconWorld,
    },
    {
      title: "Blog",
      url: `/project/${projectId}/blog`,
      icon: IconFileDescription,
    },
    {
      title: "Branding",
      url: `/project/${projectId}/branding`,
      icon: IconPalette,
    },

  ], [projectId])

  if (isPending) {
    return (
      <Sidebar collapsible="icon" {...props}
        className=""
      >
        <SidebarHeader>
          <Skeleton className="h-12 w-full" />
        </SidebarHeader>
        <SidebarContent className="p-4">
          <Skeleton className="h-8 w-full mb-2" />
          <Skeleton className="h-8 w-full mb-2" />
          <Skeleton className="h-8 w-full mb-2" />
        </SidebarContent>
      </Sidebar>
    );
  }

  return (
    // 3. CHANGE collapsible="offcanvas" TO "icon"
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <ProjectSwitcher />
      </SidebarHeader>

      <SidebarContent>
        <NavMain items={navMain} />
      </SidebarContent>

      <SidebarFooter>
        {!session ? <p>invalid session</p> : <NavFooter user={session.user} />}
      </SidebarFooter>

      {/* 4. ADD THE RAIL (Handles the resize/collapse interaction) */}
      <SidebarRail />
    </Sidebar>
  )
}
