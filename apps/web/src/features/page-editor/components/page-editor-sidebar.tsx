import * as React from "react"
import { useCallback } from "react"
import {
  ArrowLeft,
  Home,
  Palette,
  LayoutGrid,
  type LucideIcon
} from "lucide-react"
import { IconBrowser } from "@tabler/icons-react"

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import { Button } from "@/components/ui/button"
import { useProject } from "@/hooks/use-project"
import { LoaderLink } from "@/components/loader-link"
import { BrandingPanel } from "./branding-panel"
import { SectionsPanel } from "./sections-panel"
import { useSidebarNav } from "@f/page-editor/lib/sidebar-nav-context"
import { Trans, useLingui } from "@lingui/react/macro"

// =============================================================================
// TYPES
// =============================================================================

type SidebarMenuItemType = {
  title: string
  icon: LucideIcon | React.ElementType
  id: string
}

const menu: SidebarMenuItemType[] = [
  { id: "sections", title: "Sections", icon: LayoutGrid },
  { id: "pages", title: "Pages", icon: IconBrowser },
  { id: "branding", title: "Branding", icon: Palette },
] as const

// =============================================================================
// PAGES PANEL - Shows list of pages
// =============================================================================

function PagesPanel() {
  const { data: project } = useProject()

  return (
    <div className="flex flex-col items-stretch gap-4">
      {project.pages.map((page) => (
        <Button
          key={page.id}
          asChild
          className="justify-start"
          variant="ghost"
        >
          <LoaderLink
            to="/project/$projectId/page/$pageId"
            params={{ projectId: project.id, pageId: page.id }}
          >
            {page.name} {!page.slug && <Home />}
          </LoaderLink>
        </Button>
      ))}
    </div>
  )
}

export function PageEditorSidebar() {
  const { t } = useLingui();
  // Get navigation from context (provided by SidebarNavProvider in page-editor-route)
  const { push, pop, stack } = useSidebarNav()

  const isRoot = stack.length === 0
  const currentItem = stack[stack.length - 1] ?? null

  // Navigate to a root menu item
  const handleRootNavigate = useCallback((id: string) => {
    let component: React.ReactNode = null
    let title = ""

    switch (id) {
      case "sections":
        component = <SectionsPanel />
        title = t`Sections`
        break
      case "pages":
        component = <PagesPanel />
        title = t`Pages`
        break
      case "branding":
        component = <BrandingPanel />
        title = t`Branding`
        break
    }

    if (component) {
      push({ id, title, component })
    }
  }, [push, t])

  // Get the header title
  const headerTitle = isRoot ? t`Settings` : currentItem?.title ?? ""

  // Can go back if not at root
  const canGoBack = !isRoot

  return (
    <div className="flex flex-col bg-sidebar h-full">

      <Sidebar collapsible="none" className={`${stack[0]?.id == "branding" ? "w-100" : "w-64"} border-r h-full bg-background overflow-hidden`}>

        {/* HEADER */}
        <SidebarHeader className="px-5 overflow-hidden relative h-14  ">
          <div className="flex items-center gap-2 w-full h-full absolute inset-0 px-5 rounded-br-2xl border-b border-border">
            {canGoBack ? (
              <Button
                variant="secondary"
                onClick={pop}
                size="sm"
              >
                <ArrowLeft className="size-4" />
                <span className="font-medium text-sm text-sidebar-foreground">
                  <Trans>Back</Trans>
                </span>
              </Button>
            ) : (
              <h3 className="text-xl font-medium text-sidebar-foreground">
                {headerTitle}
              </h3>
            )}
          </div>
        </SidebarHeader>

        {/* CONTENT */}
        <SidebarContent className="relative overflow-hidden">
          <div className="w-full h-full absolute inset-0 overflow-y-auto">
            {isRoot ? (
              // Root menu
              <SidebarGroup>
                <SidebarGroupContent>
                  <SidebarMenu className="px-2">
                    {menu.map((item, index) => {
                      const uniqueKey = item.id || index
                      const itemTitleMap: Record<string, string> = {
                        sections: t`Sections`,
                        pages: t`Pages`,
                        branding: t`Branding`,
                      }
                      const itemTitle = itemTitleMap[item.id] ?? item.title
                      return (
                        <SidebarMenuItem key={uniqueKey}>
                          <SidebarMenuButton
                            tooltip={itemTitle}
                            onClick={() => handleRootNavigate(item.id)}
                            className="group/menu-btn justify-between flex items-center gap-2"
                          >
                            <div className="flex items-center gap-2">
                              {item.icon && <item.icon className="w-[20px]" />}
                              <span className="transition-transform duration-200 group-hover/menu-btn:translate-x-1">
                                {itemTitle}
                              </span>
                            </div>
                          </SidebarMenuButton>
                        </SidebarMenuItem>
                      )
                    })}
                  </SidebarMenu>
                </SidebarGroupContent>
              </SidebarGroup>
            ) : (
              // Current panel content
              <div className="p-4">
                {currentItem?.component}
              </div>
            )}
          </div>
        </SidebarContent>
      </Sidebar>
    </div>
  )
}
