import * as React from "react"
import { useState } from "react"
import { ChevronsUpDown, Loader, Plus } from "lucide-react"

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
      <SidebarMenuItem className="w-full">
        <DropdownMenu>
          <DropdownMenuTrigger className="w-full" asChild>
            <SidebarMenuButton
              size="default"
              className="bg-layer-3 data-[state=open]:bg-layer-4 hover:bg-layer-4 rounded-xl w-full flex"
            >
              <div className="flex gap-1 w-full justify-between">
                <div className="flex gap-2 items-center pl-1 text-left text-sm leading-tight">
                  <p className="break-keep font-bold truncate">
                    {activeProject?.name || "Select Project"}
                  </p>
                </div>
                <ChevronsUpDown className="size-5" />
              </div>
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
