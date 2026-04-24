/**
 * Editor Content - Node Types
 *
 * Defines the core node structure for the page builder.
 * Uses discriminated unions for type-safe node handling.
 * This is the canonical source of truth for all node types.
 */

import type { SectionProps, SectionVariantId } from './section';
import type { AtomProps, AtomType, AtomPropsOf } from './atom';

// =============================================================================
// NODE TYPE DISCRIMINATORS
// =============================================================================

/**
 * Discriminated union for node types.
 * SECTION: Container nodes that hold other nodes in named slots
 * ATOM: Leaf nodes that render atomic UI elements
 */
export type NodeType = 'section' | 'atom';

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
  type: 'section';

  variantId: SectionVariantId

  /** Variant-specific settings (layout/configuration). */
  props: SectionProps;

  /**
   * Named slots containing arrays of child node IDs.
   * @example { body: ['text-1', 'text-2'], actions: ['btn-1'], media: ['img-1'] }
   */
  slots: Record<string, string[]>;
}

// =============================================================================
// ATOM NODE (Leaf Element)
// =============================================================================

/**
 * AtomNode: An atomic UI element that renders inside section slots.
 * These are leaf nodes that cannot contain children.
 */
export interface AtomNode<T extends AtomType = AtomType> extends BaseNode {
  type: 'atom';

  /** The type of atomic component to render. */
  atomType: T;

  /** Props passed to the component. Schema varies by componentType. */
  props: AtomPropsOf<T>;
}


// =============================================================================
// UNION TYPES
// =============================================================================

export type ContainerNode = SectionNode;

/**
 * Discriminated union of all node types.
 * Use type narrowing: `if (node.type === 'SECTION') { ... }`
 */
export type BuilderNode = SectionNode | AtomNode;

// =============================================================================
// TYPE GUARDS
// =============================================================================

/**
 * Type guard to check if a node is a SectionNode.
 */
export function isSectionNode(node: BuilderNode): node is SectionNode {
  return node.type === 'section';
}

/**
 * Type guard to check if a node is a structured slot item.
 */
export function isAtomNode(node: BuilderNode): node is AtomNode {
  return node.type === 'atom';
}

/**
 * Type guard to check if a node can contain child slots.
 */
export function isContainerNode(node: BuilderNode): node is ContainerNode {
  return isSectionNode(node);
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
  accepts: AtomType[];
  maxItems?: number;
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
  data: Partial<SectionProps> | Partial<AtomProps>;
}
