/**
 * Page Editor - Type Definitions
 *
 * Architecture: Normalized (Flat) State with Slot-Based Content
 * - Nodes are stored in a flat Record<id, Node> lookup table
 * - Tree structure is reconstructed at runtime via parentId references
 * - ALL content (text, images, etc.) is now slot-based for maximum flexibility
 * - Sections have settings (layout config) and slots (content)
 *
 * NOTE: Content model types (ComponentProps, SectionSettings, ComponentVariant,
 * SectionCategory, BuilderNode, etc.) are now owned by @sme-suite/editor-content.
 * This file re-exports them for convenience and adds editor-specific types only.
 */

import type {
  Branding,
  SectionSettings,
  BuilderNode,
} from '@sme-suite/editor-content';

import {
  isSectionNode,
  isSlotItemNode,
  isComponentNode,
  isContainerNode,
} from '@sme-suite/editor-content';

// =============================================================================
// Re-export canonical content model types from shared package
// =============================================================================

export type {
  Branding,
  TypeScaleRatio,
  ButtonStyle,
} from '@sme-suite/editor-content';

export type {
  ComponentProps,
  ComponentSize,
  TextSize,
  ButtonVariant,
  BadgeVariant,
  LinkVariant,
  AnyVariant,
  TextAs,
  TextAlign,
  TextWeight,
  TextColor,
  DividerOrientation,
  DividerStyleVariant,
  VideoProvider,
  LinkType,
  SectionSettings,
} from '@sme-suite/editor-content';

export type {
  NodeType,
  StructuredItemType,
  BaseNode,
  SectionNode,
  ComponentNode,
  SlotItemNode,
  StructuredSlotState,
  ContainerNode,
  BuilderNode,
  MoveNodePayload,
  UpdateNodePayload,
  SlotConstraint,
  SectionVariantDefinition,
} from '@sme-suite/editor-content';

export type {
  PropField,
  PropFieldType,
  TextPropField,
  NumberPropField,
  BooleanPropField,
  SelectPropField,
  ButtonGroupPropField,
  ColorPropField,
  SliderPropField,
  LinkTypePropField,
  PageSelectPropField,
  IconSearchPropField,
} from '@sme-suite/editor-content';

export type {
  ComponentVariant,
  SectionCategory,
} from '@sme-suite/editor-content';

export {
  isSectionNode,
  isSlotItemNode,
  isComponentNode,
  isContainerNode,
} from '@sme-suite/editor-content';

// =============================================================================
// EDITOR-SPECIFIC TYPES (not in shared package)
// =============================================================================

/**
 * The complete state shape for the page builder.
 * Uses normalized (flat) storage for O(1) lookups.
 */
export interface BuilderState {
  /** Global branding/theme settings */
  branding: Branding;

  /** Page data structure */
  page: {
    /** Ordered array of root-level section IDs */
    rootOrder: string[];

    /**
     * Normalized node storage.
     * All nodes (sections and components) stored in a flat lookup table.
     */
    nodes: Record<string, BuilderNode>;

    /** Currently selected node ID for editing */
    selectedNodeId: string | null;

    /** Currently hovered node ID for hover states */
    hoveredNodeId: string | null;
  };
}

// =============================================================================
// LEGACY SUPPORT - Will be removed
// =============================================================================

/**
 * @deprecated Use SectionSettings instead. Content is now slot-based.
 */
export type SectionContent = SectionSettings;