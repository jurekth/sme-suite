import * as React from "react"
import * as DropdownMenuPrimitive from "@radix-ui/react-dropdown-menu"
import { motion } from "framer-motion"
import { CheckIcon, ChevronRightIcon, CircleIcon } from "lucide-react"

import { cn } from "@/lib/utils"

type DropdownMenuHighlightRect = {
  top: number
  left: number
  width: number
  height: number
}

type DropdownMenuHighlightContextValue = {
  setActiveElement: (element: HTMLElement | null) => void
}

const DropdownMenuHighlightContext =
  React.createContext<DropdownMenuHighlightContextValue | null>(null)

function DropdownMenu({
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Root>) {
  return <DropdownMenuPrimitive.Root data-slot="dropdown-menu" {...props} />
}

function DropdownMenuPortal({
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Portal>) {
  return (
    <DropdownMenuPrimitive.Portal data-slot="dropdown-menu-portal" {...props} />
  )
}

function DropdownMenuTrigger({
  className,
  asChild,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Trigger>) {
  return (
    <DropdownMenuPrimitive.Trigger
      data-slot="dropdown-menu-trigger"
      asChild={asChild}
      className={cn(
        !asChild &&
        "inline-flex items-center justify-center rounded-full bg-gray-100 px-4 py-2 text-sm font-medium text-blue-500 transition-colors hover:bg-gray-200 focus:outline-none",
        className
      )}
      {...props}
    />
  )
}

function DropdownMenuContent({
  className,
  sideOffset = 8,
  children,
  onPointerLeave,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Content>) {
  const contentRef = React.useRef<HTMLDivElement>(null)
  const [highlightRect, setHighlightRect] =
    React.useState<DropdownMenuHighlightRect | null>(null)

  const setActiveElement = React.useCallback((element: HTMLElement | null) => {
    const contentElement = contentRef.current

    if (!element || !contentElement) {
      setHighlightRect(null)
      return
    }

    const contentRect = contentElement.getBoundingClientRect()
    const elementRect = element.getBoundingClientRect()
    const nextRect = {
      top: elementRect.top - contentRect.top,
      left: elementRect.left - contentRect.left,
      width: elementRect.width,
      height: elementRect.height,
    }

    setHighlightRect((currentRect) => {
      if (
        currentRect &&
        currentRect.top === nextRect.top &&
        currentRect.left === nextRect.left &&
        currentRect.width === nextRect.width &&
        currentRect.height === nextRect.height
      ) {
        return currentRect
      }

      return nextRect
    })
  }, [])

  const contextValue = React.useMemo<DropdownMenuHighlightContextValue>(
    () => ({ setActiveElement }),
    [setActiveElement]
  )

  return (
    <DropdownMenuPrimitive.Portal>
      <DropdownMenuHighlightContext.Provider value={contextValue}>
        <DropdownMenuPrimitive.Content
          ref={contentRef}
          data-slot="dropdown-menu-content"
          sideOffset={sideOffset}
          className={cn(
            "relative z-50 min-w-[12rem] overflow-hidden rounded-3xl bg-white p-2 shadow-xl",
            className
          )}
          onPointerLeave={(event) => {
            setActiveElement(null)
            onPointerLeave?.(event)
          }}
          {...props}
        >
          {highlightRect && (
            <motion.div
              className="pointer-events-none absolute z-0 rounded-xl bg-gray-100"
              initial={false}
              animate={highlightRect}
              transition={{ type: "spring", stiffness: 700, damping: 45 }}
            />
          )}
          {children}
        </DropdownMenuPrimitive.Content>
      </DropdownMenuHighlightContext.Provider>
    </DropdownMenuPrimitive.Portal>
  )
}

function DropdownMenuGroup({
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Group>) {
  return (
    <DropdownMenuPrimitive.Group data-slot="dropdown-menu-group" {...props} />
  )
}

function DropdownMenuItem({
  className,
  inset,
  variant = "default",
  children,
  disabled,
  onFocus,
  onPointerEnter,
  onPointerMove,
  ...props
}: Omit<React.ComponentProps<typeof DropdownMenuPrimitive.Item>, "asChild"> & {
  inset?: boolean
  variant?: "default" | "destructive"
}) {
  const highlightContext = React.useContext(DropdownMenuHighlightContext)

  const activateItem = React.useCallback((element: HTMLElement) => {
    if (!disabled) {
      highlightContext?.setActiveElement(element)
    }
  }, [disabled, highlightContext])

  return (
    <DropdownMenuPrimitive.Item
      {...props}
      data-slot="dropdown-menu-item"
      data-inset={inset}
      data-variant={variant}
      disabled={disabled}
      className={cn(
        "relative z-10 flex cursor-default items-center rounded-xl px-3 py-2.5 text-sm outline-hidden select-none data-[variant=destructive]:text-red-500 data-[disabled]:pointer-events-none data-[disabled]:opacity-50 data-[inset]:pl-8 [&_svg]:hidden",
        className
      )}
      onFocus={(event) => {
        activateItem(event.currentTarget)
        onFocus?.(event)
      }}
      onPointerEnter={(event) => {
        activateItem(event.currentTarget)
        onPointerEnter?.(event)
      }}
      onPointerMove={(event) => {
        activateItem(event.currentTarget)
        onPointerMove?.(event)
      }}
    >
      <span className="flex min-w-0 flex-1 items-center">
        {children}
      </span>
    </DropdownMenuPrimitive.Item>
  )
}

function DropdownMenuCheckboxItem({
  className,
  children,
  checked,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.CheckboxItem>) {
  return (
    <DropdownMenuPrimitive.CheckboxItem
      data-slot="dropdown-menu-checkbox-item"
      className={cn(
        "relative flex cursor-default items-center gap-2 rounded-xl py-2.5 pr-2 pl-8 text-sm outline-hidden select-none focus:bg-gray-100 data-[disabled]:pointer-events-none data-[disabled]:opacity-50 transition-colors",
        className
      )}
      checked={checked}
      {...props}
    >
      <span className="pointer-events-none absolute left-2 flex h-4 w-4 items-center justify-center">
        <DropdownMenuPrimitive.ItemIndicator>
          <CheckIcon className="h-4 w-4" />
        </DropdownMenuPrimitive.ItemIndicator>
      </span>
      {children}
    </DropdownMenuPrimitive.CheckboxItem>
  )
}

function DropdownMenuRadioGroup({
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.RadioGroup>) {
  return (
    <DropdownMenuPrimitive.RadioGroup
      data-slot="dropdown-menu-radio-group"
      {...props}
    />
  )
}

function DropdownMenuRadioItem({
  className,
  children,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.RadioItem>) {
  return (
    <DropdownMenuPrimitive.RadioItem
      data-slot="dropdown-menu-radio-item"
      className={cn(
        "relative flex cursor-default items-center gap-2 rounded-xl py-2.5 pr-2 pl-8 text-sm outline-hidden select-none focus:bg-gray-100 data-[disabled]:pointer-events-none data-[disabled]:opacity-50 transition-colors",
        className
      )}
      {...props}
    >
      <span className="pointer-events-none absolute left-2 flex h-4 w-4 items-center justify-center">
        <DropdownMenuPrimitive.ItemIndicator>
          <CircleIcon className="h-2 w-2 fill-current" />
        </DropdownMenuPrimitive.ItemIndicator>
      </span>
      {children}
    </DropdownMenuPrimitive.RadioItem>
  )
}

function DropdownMenuLabel({
  className,
  inset,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Label> & {
  inset?: boolean
}) {
  return (
    <DropdownMenuPrimitive.Label
      data-slot="dropdown-menu-label"
      data-inset={inset}
      className={cn(
        "px-3 py-2 text-sm font-medium data-[inset]:pl-8",
        className
      )}
      {...props}
    />
  )
}

function DropdownMenuSeparator({
  className,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Separator>) {
  return (
    <DropdownMenuPrimitive.Separator
      data-slot="dropdown-menu-separator"
      className={cn("-mx-2 my-1 h-px bg-gray-100", className)}
      {...props}
    />
  )
}

function DropdownMenuShortcut({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="dropdown-menu-shortcut"
      className={cn(
        "ml-auto text-xs tracking-widest text-gray-400",
        className
      )}
      {...props}
    />
  )
}

function DropdownMenuSub({
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Sub>) {
  return <DropdownMenuPrimitive.Sub data-slot="dropdown-menu-sub" {...props} />
}

function DropdownMenuSubTrigger({
  className,
  inset,
  children,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.SubTrigger> & {
  inset?: boolean
}) {
  return (
    <DropdownMenuPrimitive.SubTrigger
      data-slot="dropdown-menu-sub-trigger"
      data-inset={inset}
      className={cn(
        "flex cursor-default items-center gap-2 rounded-xl px-3 py-2.5 text-sm outline-hidden select-none focus:bg-gray-100 data-[state=open]:bg-gray-100 data-[inset]:pl-8 transition-colors",
        className
      )}
      {...props}
    >
      {children}
      <ChevronRightIcon className="ml-auto h-4 w-4" />
    </DropdownMenuPrimitive.SubTrigger>
  )
}

function DropdownMenuSubContent({
  className,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.SubContent>) {
  return (
    <DropdownMenuPrimitive.SubContent
      data-slot="dropdown-menu-sub-content"
      className={cn(
        "z-50 min-w-[12rem] overflow-hidden rounded-3xl bg-white p-2 shadow-xl",
        className
      )}
      {...props}
    />
  )
}

export {
  DropdownMenu,
  DropdownMenuPortal,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuItem,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
}
