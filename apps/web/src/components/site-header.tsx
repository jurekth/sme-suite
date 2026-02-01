import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { HelpCircle } from "lucide-react"
import type { ReactNode } from "react"

export function SiteHeader({ title, children }: { title: string, children?: ReactNode }) {
  return (
    <header className="flex h-(--header-height) shrink-0 items-center gap-2 border-b transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-(--header-height)">
      <div className="flex w-full items-center px-4 lg:px-6">
        <div className="flex-1 gap-1  lg:gap-2 flex items-center">
          <SidebarTrigger className="-ml-1" />
          <Separator
            orientation="vertical"
            className="mx-2 data-[orientation=vertical]:h-4"
          />
          <h1 className="text-base font-medium">{title}</h1>
        </div>

        <div className="flex items-center gap-2">
          {children}
        </div>
        <div className="flex-1 flex items-center justify-end">
            <Button variant={"secondary"}><HelpCircle></HelpCircle> Help</Button>
        </div>
      </div>
    </header>
  )
}
