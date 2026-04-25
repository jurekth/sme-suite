import { cn } from "@/lib/utils"
import { motion, type HTMLMotionProps } from "motion/react"
import * as React from "react"

const FloatingItem = React.forwardRef<HTMLDivElement, HTMLMotionProps<"div">>(
    ({ children, className, ...props }, ref) => {
        return (
            <motion.div
                ref={ref}
                className={cn(
                    "shadow-[0px_0px_0px_1px_rgba(0,0,0,0.05),0px_4px_16px_0px_rgba(0,0,0,0.1),inset_0_1px_0_0_white] outline-1 outline-neutral-200",
                    "rounded-2xl bg-white p-1",
                    className
                )}
                {...props}
            >
                {children}
            </motion.div>
        )
    }
)
FloatingItem.displayName = "FloatingItem"

export { FloatingItem }