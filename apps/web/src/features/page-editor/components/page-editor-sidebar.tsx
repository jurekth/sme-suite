import * as React from "react"
import { useCallback } from "react"
import { motion, AnimatePresence, type Transition } from "motion/react"
import {
  ArrowLeft,
  Home,
  Palette,
  LayoutGrid,
  Plus,
  type LucideIcon
} from "lucide-react"
import { IconBrowser } from "@tabler/icons-react"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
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
import { AddSectionPanel } from "./add-section-panel"
import { useSidebarNav } from "@f/page-editor/lib/sidebar-nav-context"
import { Separator } from "@/components/ui/separator"

// =============================================================================
// TYPES
// =============================================================================

type SidebarMenuItemType = {
  title: string
  icon: LucideIcon | React.ElementType
  id: string
}

const menu: SidebarMenuItemType[] = [
  { id: "add-section", title: "Add Section", icon: Plus },
  { id: "sections", title: "Sections", icon: LayoutGrid },
  { id: "pages", title: "Pages", icon: IconBrowser },
  { id: "branding", title: "Branding", icon: Palette },
] as const

// =============================================================================
// ANIMATION CONFIG
// =============================================================================

const snappyTransition: Transition = {
  type: "spring",
  stiffness: 500,
  damping: 45,
  mass: 1
}

const slideVariants = {
  enter: (direction: number) => ({
    x: direction > 0 ? "100%" : "-100%",
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
  },
  exit: (direction: number) => ({
    x: direction < 0 ? "100%" : "-100%",
    opacity: 0,
  }),
}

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
  // Get navigation from context (provided by SidebarNavProvider in page-editor-route)
  const { push, pop, stack, direction } = useSidebarNav()

  const isRoot = stack.length === 0
  const currentItem = stack[stack.length - 1] ?? null

  // Navigate to a root menu item
  const handleRootNavigate = useCallback((id: string) => {
    let component: React.ReactNode = null
    let title = ""

    switch (id) {
      case "add-section":
        component = <AddSectionPanel />
        title = "Add Section"
        break
      case "sections":
        component = <SectionsPanel />
        title = "Sections"
        break
      case "pages":
        component = <PagesPanel />
        title = "Pages"
        break
      case "branding":
        component = <BrandingPanel />
        title = "Branding"
        break
    }

    if (component) {
      push({ id, title, component })
    }
  }, [push])

  // Generate a unique key for animation based on stack
  const stackKey = stack.map(item => item.id).join("/") || "root"

  // Get the header title
  const headerTitle = isRoot ? "Settings" : currentItem?.title ?? ""

  // Can go back if not at root
  const canGoBack = !isRoot

  return (
    <div className="flex flex-col bg-sidebar h-full">

      <Sidebar collapsible="none" className={`${stack[0]?.id == "branding" ? "w-100" : "w-64"} animate-in slide-in-from-left-100 duration-300 ease-in-out border-r h-full bg-background overflow-hidden`}>

        {/* HEADER */}
        <SidebarHeader className="px-5 overflow-hidden relative h-14  ">
          <AnimatePresence mode="popLayout" initial={false} custom={direction}>
            <motion.div
              key={stackKey + "-header"}
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={snappyTransition}
              className="flex items-center gap-2 w-full h-full absolute inset-0 px-5 rounded-br-2xl border-b border-border"
            >
              {canGoBack ? (
                <Button
                  variant="secondary"
                  onClick={pop}
                  size="sm"
                >
                  <ArrowLeft className="size-4" />
                  <span className="font-medium text-sm text-sidebar-foreground">
                    Back
                  </span>
                </Button>
              ) : (
                <h3 className="text-xl font-medium text-sidebar-foreground">
                  {headerTitle}
                </h3>
              )}
            </motion.div>
          </AnimatePresence>
        </SidebarHeader>

        {/* CONTENT */}
        <SidebarContent className="relative overflow-hidden">
          <AnimatePresence mode="popLayout" initial={false} custom={direction}>
            <motion.div
              key={stackKey + "-content"}
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={snappyTransition}
              className="w-full h-full absolute inset-0 overflow-y-auto"
            >
              {isRoot ? (
                // Root menu
                <SidebarGroup>
                  <SidebarGroupContent>
                    <SidebarMenu className="px-2">
                      {menu.map((item, index) => {
                        const uniqueKey = item.id || index
                        return (
                          <SidebarMenuItem key={uniqueKey}>
                            <SidebarMenuButton
                              tooltip={item.title}
                              onClick={() => handleRootNavigate(item.id)}
                              className="group/menu-btn justify-between flex items-center gap-2"
                            >
                              <div className="flex items-center gap-2">
                                {item.icon && <item.icon className="w-[20px]" />}
                                <span className="transition-transform duration-200 group-hover/menu-btn:translate-x-1">
                                  {item.title}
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
            </motion.div>
          </AnimatePresence>
        </SidebarContent>
      </Sidebar>
    </div>
  )
}
