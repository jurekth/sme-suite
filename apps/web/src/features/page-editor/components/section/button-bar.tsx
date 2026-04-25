import * as React from "react"
import { cn } from "@/lib/utils"
import { FloatingItem } from "@/components/ui/floating-item"
import type { HTMLMotionProps } from "motion/react"

const ButtonBar = React.forwardRef<HTMLDivElement, HTMLMotionProps<"div">>(
    ({ className, ...props }, ref) => (
        <FloatingItem
            ref={ref}
            className={cn(
                "inline-flex h-12 items-center justify-center text-neutral-600",
                className
            )}
            {...props}
        />
    )
)
ButtonBar.displayName = "ButtonBar"

export interface ButtonBarItemProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    isActive?: boolean
}

const ButtonBarItem = React.forwardRef<HTMLButtonElement, ButtonBarItemProps>(
    ({ className, isActive, ...props }, ref) => {
        return (
            <button
                ref={ref}
                type="button"
                className={cn(
                    "inline-flex h-full items-center justify-center whitespace-nowrap rounded-xl text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
                    isActive
                        ? "bg-background text-foreground shadow-sm"
                        : "hover:bg-neutral-100 hover:text-foreground",
                    className
                )}
                {...props}
            />
        )
    }
)
ButtonBarItem.displayName = "ButtonBarItem"

const ButtonBarTextButton = React.forwardRef<HTMLButtonElement, ButtonBarItemProps>(
    ({ className, ...props }, ref) => (
        <ButtonBarItem ref={ref} className={cn("px-4", className)} {...props} />
    )
)
ButtonBarTextButton.displayName = "ButtonBarTextButton"

export interface ButtonBarIconProps extends ButtonBarItemProps {
    icon: React.ElementType
}

const ButtonBarIconButton = React.forwardRef<HTMLButtonElement, ButtonBarIconProps>(
    ({ className, icon: Icon, ...props }, ref) => (
        <ButtonBarItem ref={ref} className={cn("aspect-square px-0", className)} {...props}>
            <Icon className="h-5 w-5" />
        </ButtonBarItem>
    )
)
ButtonBarIconButton.displayName = "ButtonBarIconButton"

const ButtonBarIconTextButton = React.forwardRef<HTMLButtonElement, ButtonBarIconProps>(
    ({ className, icon: Icon, children, ...props }, ref) => (
        <ButtonBarItem ref={ref} className={cn("gap-2 pr-4 pl-3", className)} {...props}>
            <Icon className="h-4 w-4" />
            {children}
        </ButtonBarItem>
    )
)
ButtonBarIconTextButton.displayName = "ButtonBarIconTextButton"

export {
    ButtonBar,
    ButtonBarItem,
    ButtonBarTextButton,
    ButtonBarIconButton,
    ButtonBarIconTextButton,
}