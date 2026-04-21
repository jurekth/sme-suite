/**
 * Editor Content - Node Types
 *
 * Defines the core node structure for the page builder.
 * Uses discriminated unions for type-safe node handling.
 * This is the canonical source of truth for all node types.
 */

import type { SectionCategory, ComponentVariant } from './variants';
import type { ComponentProps, SectionSettings } from './props';

// =============================================================================
// NODE TYPE DISCRIMINATORS
// =============================================================================

/**
 * Discriminated union for node types.
 * SECTION: Container nodes that hold other nodes in named slots
 * SLOT_ITEM: Structured slot item container (repeated homogeneous items)
 * COMPONENT: Leaf nodes that render atomic UI elements
 */
export type NodeType = 'SECTION' | 'COMPONENT' | 'SLOT_ITEM';

/**
 * Supported structured slot item types.
 */
export type StructuredItemType =
  | 'feature'
  | 'testimonial'
  | 'stat'
  | 'logo'
  | 'team-member'
  | 'pricing-tier'
  | 'faq-item'
  | 'timeline-step'
  | 'gallery-item'
  | 'blog-post';

/**
 * Common base properties shared by all nodes.
 */
export interface BaseNode {
  /** Unique identifier for this node */
  id: string;
  /** Discriminator for the node type */
  type: NodeType;
  /** Reference to parent node (null for root sections) */
  parentId: string | null;
  /** Name of the slot this node occupies in its parent (null for root sections) */
  slotName: string | null;
  /** Shared identity used to sync structured-slot template children across items */
  templateKey?: string | null;
}

// =============================================================================
// SECTION NODE (Container)
// =============================================================================

/**
 * SectionNode: A container that holds content via named slots.
 *
 * Standard slot names:
 * - body: Main content area (text, headings, descriptions)
 * - actions: CTA buttons and links
 * - media: Images, videos, icons
 */
export interface SectionNode extends BaseNode {
  type: 'SECTION';

  /** Logical category for grouping sections. */
  sectionType: SectionCategory;

  /**
   * Visual implementation ID. Maps to a React component in the registry.
   * @example 'hero-centered', 'hero-split'
   */
  variantId: string;

  /** Variant-specific settings (layout/configuration). */
  settings: SectionSettings;

  /**
   * Named slots containing arrays of child node IDs.
   * @example { body: ['text-1', 'text-2'], actions: ['btn-1'], media: ['img-1'] }
   */
  slots: Record<string, string[]>;

  /** Per-section runtime state for opt-in structured slots. */
  structuredSlots?: Record<string, StructuredSlotState>;
}

// =============================================================================
// COMPONENT NODE (Atomic Element)
// =============================================================================

/**
 * ComponentNode: An atomic UI element that renders inside section slots.
 * These are leaf nodes that cannot contain children.
 */
export interface ComponentNode extends BaseNode {
  type: 'COMPONENT';

  /** The type of atomic component to render. */
  componentType: ComponentVariant;

  /** Props passed to the component. Schema varies by componentType. */
  props: ComponentProps;
}

// =============================================================================
// SLOT ITEM NODE (Structured Slot Item)
// =============================================================================

/**
 * Structured slot item container.
 * Each item renders a shared structure defined by a hidden template item.
 */
export interface SlotItemNode extends BaseNode {
  type: 'SLOT_ITEM';
  itemType: StructuredItemType;
  slots: Record<string, string[]>;
}

/**
 * Per-slot structured slot state.
 */
export interface StructuredSlotState {
  templateItemId: string;
  itemType: StructuredItemType;
}

// =============================================================================
// UNION TYPES
// =============================================================================

export type ContainerNode = SectionNode | SlotItemNode;

/**
 * Discriminated union of all node types.
 * Use type narrowing: `if (node.type === 'SECTION') { ... }`
 */
export type BuilderNode = SectionNode | SlotItemNode | ComponentNode;

// =============================================================================
// TYPE GUARDS
// =============================================================================

/**
 * Type guard to check if a node is a SectionNode.
 */
export function isSectionNode(node: BuilderNode): node is SectionNode {
  return node.type === 'SECTION';
}

/**
 * Type guard to check if a node is a structured slot item.
 */
export function isSlotItemNode(node: BuilderNode): node is SlotItemNode {
  return node.type === 'SLOT_ITEM';
}

/**
 * Type guard to check if a node is a ComponentNode.
 */
export function isComponentNode(node: BuilderNode): node is ComponentNode {
  return node.type === 'COMPONENT';
}

/**
 * Type guard to check if a node can contain child slots.
 */
export function isContainerNode(node: BuilderNode): node is ContainerNode {
  return isSectionNode(node) || isSlotItemNode(node);
}

// =============================================================================
// SLOT CONSTRAINT TYPES
// =============================================================================

/**
 * Defines what component types are allowed in a specific slot.
 */
export interface SlotConstraint {
  name: string;
  label: string;
  accepts: ComponentVariant[];
  maxItems?: number;
}

/**
 * Registry entry for a section variant.
 */
export interface SectionVariantDefinition {
  id: string;
  name: string;
  sectionType: SectionCategory;
  slots: SlotConstraint[];
  thumbnail?: string;
}

// =============================================================================
// HELPER TYPES FOR ACTIONS
// =============================================================================

/**
 * Payload for moving a node between slots or reordering within a slot.
 */
export interface MoveNodePayload {
  nodeId: string;
  targetParentId: string;
  targetSlotName: string;
  targetIndex: number;
}

/**
 * Payload for updating node settings (sections) or props (components).
 */
export interface UpdateNodePayload {
  nodeId: string;
  data: Partial<SectionSettings> | Partial<ComponentProps>;
}