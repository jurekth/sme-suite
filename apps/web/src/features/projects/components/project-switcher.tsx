import * as React from "react"
import { useState } from "react"
import { ChevronsUpDown, Plus } from "lucide-react"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"
import { useQuery } from "@tanstack/react-query"
import { orpc } from "@/utils/orpc"
import { useNavigate, useParams } from "@tanstack/react-router"
import { IconFolder } from "@tabler/icons-react"
import { AddProjectDialog } from "./add-project-dialog"

export function ProjectSwitcher() {
  const { isMobile } = useSidebar()
  const navigate = useNavigate()
  const params = useParams({ strict: false })
  const projectId = (params as any).projectId
  const [addDialogOpen, setAddDialogOpen] = useState(false)

  const projects = useQuery(orpc.project.getAll.queryOptions())

  const activeProject = projects.data?.find((project) => project.id === projectId)

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              size="lg"
              className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground hover:bg-neutral-200/60 rounded-xl"
            >
              <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                <IconFolder className="size-4" />
              </div>
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-semibold">
                  {activeProject?.name || "Select Project"}
                </span>
                <span className="truncate text-xs">
                  {activeProject ? "Project" : "No project selected"}
                </span>
              </div>
              <ChevronsUpDown className="ml-auto" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="w-[--radix-dropdown-menu-trigger-width] min-w-56 rounded-lg"
            align="start"
            side={isMobile ? "bottom" : "right"}
            sideOffset={4}
          >
            <DropdownMenuLabel className="text-xs text-muted-foreground">
              Projects
            </DropdownMenuLabel>
            {projects.data?.map((project) => (
              <DropdownMenuItem
                key={project.id}
                onClick={() => navigate({ to: "/project/$projectId", params: { projectId: project.id } })}
                className="gap-2 p-2"
              >
                <div className="flex size-6 items-center justify-center rounded-sm border">
                  <IconFolder className="size-4 shrink-0" />
                </div>
                {project.name}
                <DropdownMenuShortcut>⌘{projects.data.indexOf(project) + 1}</DropdownMenuShortcut>
              </DropdownMenuItem>
            ))}
            <DropdownMenuSeparator />
            <DropdownMenuItem className="gap-2 p-2" onSelect={() => setAddDialogOpen(true)}>
              <div className="flex size-6 items-center justify-center rounded-md border bg-background">
                <Plus className="size-4" />
              </div>
              <div className="font-medium text-muted-foreground">Add project</div>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <AddProjectDialog open={addDialogOpen} onOpenChange={setAddDialogOpen} />
      </SidebarMenuItem>
    </SidebarMenu>
  )
}
