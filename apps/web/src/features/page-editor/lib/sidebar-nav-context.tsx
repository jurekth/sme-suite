/**
 * Sidebar Navigation Context
 * 
 * Provides a stack-based navigation system for the page editor sidebar.
 * This context is used to navigate between panels (e.g., Sections, Branding, Section Settings).
 * 
 * Usage:
 * - Wrap your component tree with <SidebarNavProvider>
 * - Use useSidebarNav() hook to access push/pop functions
 */

import { createContext, useContext, useCallback, useMemo, useState, type ReactNode } from 'react'

// =============================================================================
// TYPES
// =============================================================================

export interface NavItem {
  id: string
  title: string
  component: ReactNode
}

export interface SidebarNavContextValue {
  /** Push a new view onto the navigation stack */
  push: (item: NavItem) => void
  /** Pop the current view and go back */
  pop: () => void
  /** Pop all views and return to root */
  popToRoot: () => void
  /** Get the current stack depth (0 = root) */
  depth: number
  /** Current view ID */
  currentId: string | null
  /** Current navigation stack */
  stack: NavItem[]
  /** Animation direction: 1 = forward, -1 = backward */
  direction: number
}

// =============================================================================
// CONTEXT
// =============================================================================

const SidebarNavContext = createContext<SidebarNavContextValue | null>(null)

/**
 * Hook to access sidebar navigation from any child component
 */
export function useSidebarNav() {
  const context = useContext(SidebarNavContext)
  if (!context) {
    throw new Error('useSidebarNav must be used within SidebarNavProvider')
  }
  return context
}

/**
 * Optional hook that returns null if not within provider
 */
export function useSidebarNavOptional() {
  return useContext(SidebarNavContext)
}

// =============================================================================
// PROVIDER
// =============================================================================

interface SidebarNavProviderProps {
  children: ReactNode
}

export function SidebarNavProvider({ children }: SidebarNavProviderProps) {
  // Navigation stack: array of { id, title, component }
  // Empty array = root menu
  const [navStack, setNavStack] = useState<NavItem[]>([])
  const [direction, setDirection] = useState(0)

  const currentItem = navStack[navStack.length - 1] ?? null

  // Push a new view onto the stack
  const push = useCallback((item: NavItem) => {
    setDirection(1) // Forward
    setNavStack(prev => [...prev, item])
  }, [])

  // Pop back to previous view
  const pop = useCallback(() => {
    setDirection(-1) // Backward
    setNavStack(prev => prev.slice(0, -1))
  }, [])

  // Pop all views and return to root
  const popToRoot = useCallback(() => {
    setDirection(-1)
    setNavStack([])
  }, [])

  // Context value - memoized to prevent unnecessary re-renders
  const contextValue = useMemo<SidebarNavContextValue>(() => ({
    push,
    pop,
    popToRoot,
    depth: navStack.length,
    currentId: currentItem?.id ?? null,
    stack: navStack,
    direction,
  }), [push, pop, popToRoot, navStack, currentItem?.id, direction])

  return (
    <SidebarNavContext.Provider value={contextValue}>
      {children}
    </SidebarNavContext.Provider>
  )
}
