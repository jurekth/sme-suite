import { type UserSchema } from "@sme-suite/api/schema"
import {
    SidebarGroup,
    SidebarGroupContent,
    SidebarMenu,
    SidebarMenuItem,
    SidebarMenuButton,
} from "@/components/ui/sidebar"
import { useParams } from "@tanstack/react-router"
import { Settings } from "lucide-react"
import { useSettingsStore } from "@/features/settings/lib/store"
import { UserMenu } from "./user-menu"

export const NavFooter = ({ user }: { user: UserSchema }) => {
    const { projectId } = useParams({ strict: false })
    const openSettings = useSettingsStore((state) => state.openSettings)

    return (
        <SidebarGroup>
            <SidebarGroupContent>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton
                            tooltip="Settings"
                            onClick={() => projectId && openSettings(projectId)}
                            className="w-full group/menu-btn hover:bg-sidebar-accent hover:text-sidebar-accent-foreground transition-all duration-200 ease-in-out"
                        >
                            <Settings />
                            <span className="transition-transform duration-200 group-hover/menu-btn:translate-x-1">
                                Settings
                            </span>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
                <UserMenu user={user} />
            </SidebarGroupContent>
        </SidebarGroup>

    )
}
