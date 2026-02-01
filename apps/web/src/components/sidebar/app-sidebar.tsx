import * as React from "react"
import {
  IconDashboard,
  IconFileDescription,
  IconSettings,
  IconWorld,
  IconBrowser,
  IconUsers,
  IconChartBar
} from "@tabler/icons-react"
import { Compass, Sparkles } from "lucide-react"
import { useParams } from "@tanstack/react-router"

import { NavMain } from "@/components/nav-main"
import { NavSecondary } from "@/components/nav-secondary"
import { UserMenu } from "@/components/sidebar/user-menu"
import { ProjectSwitcher } from "@/features/projects/project-switcher"
import { authClient } from "@/lib/auth-client"
import { Skeleton } from "../ui/skeleton"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail, // 1. Import this
} from "@/components/ui/sidebar"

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
      title: "Discoverability",
      url: `/project/${projectId}/discoverability`,
      icon: Compass,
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
        title: "Team",
        url: `/project/${projectId}/team`,
        icon: IconUsers,
    },
    {
      title: "Settings",
      url: `/project/${projectId}/settings`,
      icon: IconSettings,
    },
  ], [projectId])

  if (isPending) {
    return (
      // 2. Change offcanvas to icon here too for consistency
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
        {!session ? <p>invalid session</p> : <UserMenu user={session.user} />}
      </SidebarFooter>

      {/* 4. ADD THE RAIL (Handles the resize/collapse interaction) */}
      <SidebarRail />
    </Sidebar>
  )
}