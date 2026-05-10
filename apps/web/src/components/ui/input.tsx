import * as React from "react"

import { cn } from "@/lib/utils"
import { cva } from "class-variance-authority"

const inputVariants = cva(
  "border-none h-[38px] rounded-lg px-4 text-[14px] font-medium shadow-none",
  {
    variants: {
      variant: {
        default: "bg-input-secondary text-input-secondary-foreground",
        secondary: "bg-input-secondary text-input-secondary-foreground"
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function Input({ className, type, variant, ...props }: React.ComponentProps<"input"> & { variant?: "default" | "secondary" }) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        inputVariants({ variant }),
        className
      )}
      {...props}
    />
  )
}

export { Input }
