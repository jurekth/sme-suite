import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { cx } from "class-variance-authority"
import { SiteHeader } from "./site-header"

export function SiteWrapper({ children, title, scroll = true, content }: { children: React.ReactNode, title: string, scroll?: boolean, content?: React.ReactNode }) {
    return (
        <>
           <SiteHeader title={title}/>
            <div className={cx(scroll ? "overflow-y-scroll" : "overflow-auto", "h-full")}>{children}</div>            
        </>
    )
}