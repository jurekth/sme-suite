import type { Icon as TablerIcon } from "@tabler/icons-react"
import type { LucideIcon } from "lucide-react"
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import { Link } from "@tanstack/react-router"

type IconType = TablerIcon | LucideIcon

export function NavMain({
  items,
}: {
  items: {
    title: string
    url: string
    icon?: IconType
    exact?: boolean
  }[]
}) {
  return (
    <SidebarGroup>
      <SidebarGroupContent>
        <SidebarMenu>
          {items.map((item) => (
            <SidebarMenuItem key={item.title}>
              <SidebarMenuButton
                tooltip={item.title} // 1. This prop handles the collapsed tooltip automatically
                asChild
                className="w-full group/menu-btn hover:bg-sidebar-accent hover:text-sidebar-accent-foreground transition-all duration-200 ease-in-out" // Keep your custom group
              >
                <Link
                  to={item.url}
                  activeProps={{ className: "bg-sidebar-accent text-sidebar-accent-foreground font-medium" }}
                  activeOptions={{ exact: item.exact }}                  
                  className="flex items-center gap-2 w-full" 
                >
                  {item.icon && <item.icon />}
                  <span className="transition-transform duration-200 group-hover/menu-btn:translate-x-1">
                    {item.title}
                  </span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  )
}