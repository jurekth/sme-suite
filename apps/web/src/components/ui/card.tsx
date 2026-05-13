import * as React from "react"

import { cn } from "@/lib/utils"
import { cva } from "class-variance-authority"
import { Label } from "./label"

const cardVariants = cva(
  "bg-card text-card-foreground flex flex-col gap-2 rounded-xl p-card",
  {
    variants: {
      variant: {
        border: "bg-white border border-neutral-200 shadow-[0px_4px_16px_0px_rgba(0,0,0,0.1)]",
        secondary: "rounded-[18px] border border-[#eef0f377] bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03),0_8px_24px_rgba(15,23,42,0.02)]",
      },
    },
    defaultVariants: {
      variant: "border",
    },
  }
)

function Card({ className, variant = "secondary", ...props }: React.ComponentProps<"div"> & { variant?: "border" | "secondary" }) {
  return (
    <div
      data-slot="card"
      className={cn(
        cardVariants({ variant }),
        className
      )}
      {...props}
    />
  )
}

function CardHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-header"
      className={cn(
        "@container/card-header grid auto-rows-min grid-rows-[auto_auto] items-start gap-2 has-data-[slot=card-action]:grid-cols-[1fr_auto] [.border-b]:pb-6",
        className
      )}
      {...props}
    />
  )
}

function CardTitle({ className, ...props }: React.ComponentProps<typeof Label>) {
  return (
    <Label
      data-slot="card-title"
      className={cn(className)}
      {...props}
    />
  )
}

function CardDescription({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-description"
      className={cn("text-muted-foreground text-sm", className)}
      {...props}
    />
  )
}

function CardAction({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-action"
      className={cn(
        "col-start-2 row-span-2 row-start-1 self-start justify-self-end",
        className
      )}
      {...props}
    />
  )
}

function CardContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-content"
      className={cn("", className)}
      {...props}
    />
  )
}

function CardFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-footer"
      className={cn("flex items-center px-6 [.border-t]:pt-6", className)}
      {...props}
    />
  )
}

export {
  Card,
  CardHeader,
  CardFooter,
  CardTitle,
  CardAction,
  CardDescription,
  CardContent,
}
