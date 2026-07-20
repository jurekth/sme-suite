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
import { useLingui, Trans } from "@lingui/react/macro"

export const NavFooter = ({ user }: { user: UserSchema }) => {
    const { projectId } = useParams({ strict: false })
    const openProjectSettings = useSettingsStore((state) => state.openProjectSettings)
    const { t } = useLingui()

    return (
        <SidebarGroup>
            <SidebarGroupContent>
                <SidebarMenu>
                    <SidebarMenuItem className="w-full">
                        <SidebarMenuButton
                            tooltip={t`Settings`}
                            onClick={() => projectId && openProjectSettings(projectId)}
                            className="group/menu-btn w-full transition-all duration-200 ease-in-out hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                        >
                            <Settings />
                            <span className="transition-transform duration-200 group-hover/menu-btn:translate-x-1">
                                <Trans>Settings</Trans>
                            </span>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
                <UserMenu user={user} />
            </SidebarGroupContent>
        </SidebarGroup>

    )
}
