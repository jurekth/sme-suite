import * as React from "react"
import * as TabsPrimitive from "@radix-ui/react-tabs"
import { motion, LayoutGroup } from "framer-motion"
import { cn } from "@/lib/utils"
import { Label } from "@/components/ui/label"

// -----------------------------------------------------------------------------
// 1. Context & Hooks for Internal Animation Logic
// -----------------------------------------------------------------------------

const TabsContext = React.createContext<{
  activeTab?: string
  layoutId: string
} | null>(null)

// -----------------------------------------------------------------------------
// 2. Enhanced Tabs Primitives
// -----------------------------------------------------------------------------

function Tabs({
  className,
  value,
  onValueChange,
  defaultValue,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Root>) {
  // Generate unique ID to scope animations to this specific Tabs instance
  const uniqueId = React.useId()
  const layoutId = `tabs-indicator-${uniqueId}`

  const [activeTab, setActiveTab] = React.useState<string | undefined>(
    value || defaultValue
  )

  React.useEffect(() => {
    if (value !== undefined) {
      setActiveTab(value)
    }
  }, [value])

  return (
    // LayoutGroup isolates the layout calculations to fix scroll drift/lag
    <LayoutGroup id={uniqueId}>
      <TabsContext.Provider value={{ activeTab, layoutId }}>
        <TabsPrimitive.Root
          data-slot="tabs"
          value={value}
          defaultValue={defaultValue}
          onValueChange={(val) => {
            setActiveTab(val)
            onValueChange?.(val)
          }}
          className={cn("flex flex-col gap-2", className)}
          {...props}
        />
      </TabsContext.Provider>
    </LayoutGroup>
  )
}

function TabsList({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.List>) {
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      className={cn(
        // Updated styles: bg-neutral-50
        "text-muted-foreground bg-neutral-50 inline-flex h-9 w-fit items-center justify-center rounded-lg",
        className
      )}
      {...props}
    />
  )
}

function TabsTrigger({
  className,
  value,
  children,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Trigger>) {
  const context = React.useContext(TabsContext)
  const isActive = context?.activeTab === value

  return (
    <TabsPrimitive.Trigger
      data-slot="tabs-trigger"
      value={value}
      className={cn(
        // Base Layout & Focus styles
        "inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium transition-alldisabled:pointer-events-none disabled:opacity-50",
        // Color styles 
        "data-[state=active]:text-foreground text-muted-foreground",
        // Positioning
        "relative z-0 flex-1 h-full",
        className
      )}
      {...props}
    >
      {isActive && context && (
        <motion.div
          layoutId={context.layoutId}
          // Updated styles: bg-neutral-200/60 and transform-gpu for performance
          className="absolute inset-0 bg-neutral-200/60 rounded-md transform-gpu"
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
        />
      )}
      
      <span className={cn("relative z-10 truncate")}>
        {children}
      </span>
    </TabsPrimitive.Trigger>
  )
}

function TabsContent({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Content>) {
  return (
    <TabsPrimitive.Content
      data-slot="tabs-content"
      className={cn(
        "mt-2 ring-offset-background h-full",
        className
      )}
      {...props}
    />
  )
}

export { Tabs, TabsList, TabsTrigger, TabsContent }