import * as React from "react"
import * as TabsPrimitive from "@radix-ui/react-tabs"
import { motion, LayoutGroup } from "framer-motion"
import { cn } from "@/lib/utils"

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
        "relative inline-flex h-9 w-fit items-center justify-center rounded-full bg-muted p-1",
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
        "relative z-0 flex-1 h-full inline-flex items-center justify-center whitespace-nowrap rounded-full px-3 text-sm font-medium transition-colors disabled:pointer-events-none disabled:opacity-50",
        "text-muted-foreground data-[state=active]:text-foreground",
        className
      )}
      {...props}
    >
      {isActive && context && (
        <motion.div
          layoutId={context.layoutId}
          className="absolute inset-0 bg-background rounded-full shadow-sm transform-gpu"
          transition={{ type: "spring", stiffness: 400, damping: 30 }}
          initial={false}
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