/**
 * Atom Strategy System - Type Definitions
 * 
 * Each atom type has an associated "strategy" that defines:
 * - How to render it in the editor (with editing capabilities)
 * - How to map props from the store to the atom component
 * - Metadata like icon, label, and default props
 */

import type { FC, ReactNode } from 'react';
import type { ComponentVariant, ComponentProps } from '../types';
import type { LucideIcon } from 'lucide-react';

// =============================================================================
// STRATEGY INTERFACE
// =============================================================================

/**
 * The core strategy interface that each atom type must implement.
 * This provides a clean, extensible way to add editor-specific behavior
 * to atoms without polluting the pure rendering components.
 */
export interface AtomStrategy<TProps = Record<string, unknown>> {
  /**
   * Unique identifier matching the ComponentVariant type.
   */
  type: ComponentVariant;
  
  /**
   * Display name shown in the UI (component picker, panels, etc.)
   */
  label: string;
  
  /**
   * Icon to represent this atom type.
   */
  icon: LucideIcon;
  
  /**
   * Description shown in component picker tooltips.
   */
  description: string;
  
  /**
   * Default props when creating a new instance of this atom.
   */
  defaultProps: TProps;
  
  /**
   * Maps the generic ComponentProps from the store to atom-specific typed props.
   * This handles any transformations or defaults needed.
   */
  mapProps: (props: ComponentProps) => TProps;
  
  /**
   * The editor wrapper component that handles editing behavior.
   * This wraps the pure atom from @sme-suite/editor-content with
   * editor-specific functionality (inline editing, selection, etc.)
   * 
   * Props:
   * - nodeId: The ID of the node being rendered
   * - isSelected: Whether this node is currently selected
   * - onEditModeChange: Callback when entering/exiting edit mode
   */
  EditorComponent: FC<EditorAtomProps>;
}

/**
 * Props passed to all editor atom wrapper components.
 */
export interface EditorAtomProps {
  /** The ID of the node being rendered */
  nodeId: string;
  /** Whether this node is currently selected */
  isSelected: boolean;
  /** Callback when entering/exiting edit mode (for text atoms) */
  onEditModeChange?: (editing: boolean) => void;
  /** Slot orientation - determines layout behavior */
  slotOrientation?: 'vertical' | 'horizontal';
}

// =============================================================================
// REGISTRY TYPES
// =============================================================================

/**
 * Base AtomStrategy type without generic parameter for registry usage.
 * This allows different atom strategies with different TProps types
 * to be stored in the same registry.
 */
export type AnyAtomStrategy = AtomStrategy<any>;

/**
 * A registry mapping component variants to their strategies.
 */
export type AtomStrategyRegistry = {
  [K in ComponentVariant]?: AnyAtomStrategy;
};

/**
 * Metadata for the component picker UI.
 */
export interface AtomPickerItem {
  type: ComponentVariant;
  label: string;
  icon: LucideIcon;
  description: string;
}

/**
 * Helper function to extract picker items from the registry.
 */
export function getAtomPickerItems(registry: AtomStrategyRegistry): AtomPickerItem[] {
  return Object.values(registry).map(strategy => ({
    type: strategy.type,
    label: strategy.label,
    icon: strategy.icon,
    description: strategy.description,
  }));
}
