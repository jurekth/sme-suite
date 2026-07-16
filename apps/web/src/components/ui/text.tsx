import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const textVariants = cva("text-foreground", {
  variants: {
    variant: {
      h1: "text-4xl font-semibold tracking-tight",
      h2: "text-3xl font-semibold tracking-tight",
      h3: "text-2xl font-semibold tracking-tight",
      h4: "text-xl font-semibold tracking-tight",
      h5: "text-lg font-semibold tracking-tight",
      h6: "text-base font-semibold tracking-tight",
      body: "text-base leading-7",
      "body-sm": "text-sm leading-6",
      "body-xs": "text-xs leading-5",
      "subheading": "text-sm text-neutral-500 font-semibold leading-[20px]",
      "metric": "text-xl text-foreground font-semibold leading-tight tracking-tight",
      "heading-sm": "text-sm text-neutral-800 font-semibold leading-[20px] tracking-tight",
      "action": "text-sm text-neutral-800 font-medium leading-[20px] tracking-tight",
    },
    textColor: {
      gray: "",
      black: ""
    }
  },
  defaultVariants: {
    variant: "body",
    textColor: "black"
  },
})

const compMap = {
  h1: "h1",
  h2: "h2",
  h3: "h3",
  h4: "h4",
  h5: "h5",
  h6: "h6",
  body: "p",
  "body-sm": "p",
  "body-xs": "p",
  "subheading": "p",
  "metric": "p",
  "heading-sm": "p",
  "action": "p"
}

const Text = React.forwardRef<
  HTMLSpanElement,
  React.ComponentProps<"span"> &
  VariantProps<typeof textVariants> & {
    asChild?: boolean
  }
>(({ className, variant, textColor = "black", asChild = false, ...props }, ref) => {
  const Comp = asChild ? Slot : (compMap[variant || "body"] as any)

  return (
    <Comp
      ref={ref}
      data-slot="text"
      className={cn(textVariants({ variant, textColor }), className)}
      {...props}
    />
  )
})
Text.displayName = "Text"

export { Text, textVariants }
