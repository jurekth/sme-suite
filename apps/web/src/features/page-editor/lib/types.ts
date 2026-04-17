/**
 * Page Editor - Type Definitions
 * 
 * Architecture: Normalized (Flat) State with Slot-Based Content
 * - Nodes are stored in a flat Record<id, Node> lookup table
 * - Tree structure is reconstructed at runtime via parentId references
 * - ALL content (text, images, etc.) is now slot-based for maximum flexibility
 * - Sections have settings (layout config) and slots (content)
 */

import type { LocalizedPropValue } from '@sme-suite/editor-content';

// =============================================================================
// 1. BRANDING (Global Theme Context)
// =============================================================================

/**
 * Global branding settings that apply to the entire site.
 * Injected via CSS variables at the root level for consistent theming.
 */
export interface Branding {
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    foreground: string;
  };
  typography: {
    headingFont: string;
    bodyFont: string;
    baseSize: number; // in pixels
    /** Type scale ratio for computing heading sizes */
    typeScale: TypeScaleRatio;
  };
  borderRadius: string; // e.g., '0.5rem', '8px'
  buttonStyle: ButtonStyle;
  spacing: {
    containerPadding: string;
    sectionGap: string;
  };
}

/**
 * Predefined type scale ratios.
 * Each ratio determines how much larger each heading level is compared to the previous.
 * Range is constrained to usable values (1.125 - 1.414).
 */
export type TypeScaleRatio = 
  | 'compact'         // 1.125 - Tight spacing
  | 'balanced'        // 1.200 - Balanced
  | 'classic'         // 1.250 - Classic (default)
  | 'distinct'        // 1.333 - Clear hierarchy
  | 'bold';           // 1.414 - Strong contrast

export type ButtonStyle =
  | 'gradient'        // OKLCH gradient (lighter top, solid bottom) — current default
  | 'flat'            // Solid flat fill, no gradient
  | 'skeuomorphic'    // 3D effect with highlight, shadow, and inset border
  | 'outline'         // Border only with transparent fill
  | 'pill';           // Full-width rounded pill shape

// =============================================================================
// 2. NODE TYPE DISCRIMINATORS
// =============================================================================

/**
 * Discriminated union for node types.
 * SECTION: Container nodes that hold other nodes in named slots
 * COMPONENT: Leaf nodes that render atomic UI elements
 */
export type NodeType = 'SECTION' | 'COMPONENT';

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
}

// =============================================================================
// 3. SECTION NODE (Container)
// =============================================================================

/**
 * Logical categories for sections.
 * Used to group variants that share similar purposes.
 */
export type SectionCategory =
  | 'hero'
  | 'features'
  | 'testimonials'
  | 'stats'
  | 'logos'
  | 'cta'
  | 'footer'
  | 'header'
  | 'content'
  | 'gallery'
  | 'pricing'
  | 'contact'
  | 'form'
  | 'faq'
  | 'team'
  | 'timeline'
  | 'bento'
  | 'newsletter'
  | 'video'
  | 'comparison'
  | 'blog';

/**
 * SectionNode: A container that holds content via named slots.
 * 
 * KEY ARCHITECTURAL CHANGE:
 * - `settings` = Layout/configuration options (variant-specific)
 * - `slots` = ALL content including text, images, buttons
 * 
 * Standard slot names:
 * - body: Main content area (text, headings, descriptions)
 * - actions: CTA buttons and links
 * - media: Images, videos, icons
 */
export interface SectionNode extends BaseNode {
  type: 'SECTION';
  
  /**
   * Logical category for grouping sections.
   */
  sectionType: SectionCategory;
  
  /**
   * Visual implementation ID. Maps to a React component in the registry.
   * Can be changed without losing slot children.
   * @example 'hero-centered', 'hero-split'
   */
  variantId: string;
  
  /**
   * Variant-specific settings (layout configuration).
   * NOT content - this is "how it looks", not "what it says".
   * @example { mediaPosition: 'left', alignment: 'center' }
   */
  settings: SectionSettings;
  
  /**
   * Named slots containing arrays of child node IDs.
   * ALL content is slot-based - text, images, buttons, etc.
   * 
   * Standard slots:
   * - body: Text content (headings, paragraphs, etc.)
   * - actions: CTA buttons and links  
   * - media: Images, videos, icons
   * 
   * @example { body: ['text-1', 'text-2'], actions: ['btn-1'], media: ['img-1'] }
   */
  slots: Record<string, string[]>;
}

/**
 * Settings schema for sections (layout/configuration).
 * NOT content - just how the section is configured.
 */
export interface SectionSettings {
  /** Media position for split layouts */
  mediaPosition?: 'left' | 'right';
  /** Content alignment */
  alignment?: 'left' | 'center' | 'right';
  /** Background color override */
  backgroundColor?: string;
  /** Background image URL */
  backgroundImage?: string;
  /** Allow additional variant-specific settings */
  [key: string]: unknown;
}

// =============================================================================
// 4. COMPONENT NODE (Atomic Element)
// =============================================================================

/**
 * Supported atomic component types.
 * These are leaf nodes that cannot contain children.
 */
export type ComponentVariant =
  | 'button'
  | 'link'
  | 'icon'
  | 'badge'
  | 'image'
  | 'video'
  | 'text'
  | 'divider'
  | 'blog-post-card'
  | 'blog-post-meta'
  // Form field types
  | 'field-text'
  | 'field-email'
  | 'field-phone'
  | 'field-textarea'
  | 'field-select'
  | 'field-checkbox'
  | 'field-radio'
  | 'submit-button';

/**
 * ComponentNode: An atomic UI element that renders inside section slots.
 * 
 * These are the building blocks users add to slots.
 * They have no children and render as leaf nodes.
 */
export interface ComponentNode extends BaseNode {
  type: 'COMPONENT';
  
  /**
   * The type of atomic component to render.
   * Maps to a React component in the component registry.
   */
  componentType: ComponentVariant;
  
  /**
   * Props passed to the component.
   * Schema varies by componentType.
   */
  props: ComponentProps;
}

/**
 * Props schema for components.
 * Uses index signature for flexibility while providing common typed fields.
 */
export interface ComponentProps {
  // Text component props
  content?: LocalizedPropValue;
  /** Text element type: heading, paragraph, or eyebrow */
  as?: 'heading' | 'paragraph' | 'eyebrow';
  title?: LocalizedPropValue;
  excerpt?: LocalizedPropValue;
  date?: string;
  category?: string;
  author?: string;
  readTime?: string;
  
  // Button/Link props
  label?: LocalizedPropValue;
  href?: string;
  linkType?: 'url' | 'page';
  pageId?: string;
  pageSlug?: string;
  variant?: 'primary' | 'secondary' | 'accent' | 'outline' | 'ghost' | 'default' | 'muted' | 'underline';
  /** Size for buttons/links/icons (sm, md, lg) */
  size?: 'sm' | 'md' | 'lg' | 'L' | 'XL' | '2XL' | '3XL' | 'SM' | 'Base' | 'LG';
  disabled?: boolean;
  openInNewTab?: boolean;
  
  // Image props
  src?: string;
  alt?: LocalizedPropValue;
  
  // Video props
  videoSrc?: string;
  videoProvider?: 'youtube' | 'vimeo' | 'self-hosted';
  videoId?: string;
  poster?: string;
  autoplay?: boolean;
  muted?: boolean;
  loop?: boolean;
  controls?: boolean;
  
  // Icon props
  iconName?: string;
  
  // Text styling
  weight?: 'normal' | 'medium' | 'semibold' | 'bold';
  align?: 'left' | 'center' | 'right';
  color?: 'default' | 'muted' | 'primary' | 'accent';
  
  // Form field props (shared across field types)
  /** Field name attribute (auto-generated from label if not provided) */
  name?: string;
  /** Placeholder text */
  placeholder?: LocalizedPropValue;
  /** Help text shown below the field */
  helpText?: LocalizedPropValue;
  /** Whether the field is required */
  required?: boolean;
  /** Field width: 'full' | 'half' | 'third' | 'two-thirds' */
  width?: 'full' | 'half' | 'third' | 'two-thirds';
  /** Options for select, radio, checkbox group fields */
  options?: Array<{ label: string; value: string }>;
  /** Whether to allow "Other" option (select, radio) */
  allowOther?: boolean;
  /** Layout for radio/checkbox groups: 'vertical' | 'horizontal' */
  layout?: 'vertical' | 'horizontal';
  /** Number of rows for textarea */
  rows?: number;
  /** Phone format: 'any' | 'us' | 'international' */
  format?: 'any' | 'us' | 'international';
  /** Checkbox variant: 'single' | 'group' */
  checkboxVariant?: 'single' | 'group';
  
  // Submit button props
  /** Loading state for submit button */
  isLoading?: boolean;
  /** Loading text for submit button */
  loadingText?: string;
  
  /** Allow additional component-specific props */
  [key: string]: unknown;
}

// =============================================================================
// 5. UNION TYPE FOR ALL NODES
// =============================================================================

/**
 * Discriminated union of all node types.
 * Use type narrowing: `if (node.type === 'SECTION') { ... }`
 */
export type BuilderNode = SectionNode | ComponentNode;

// =============================================================================
// 6. GLOBAL STORE STATE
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
     * Tree structure is reconstructed at runtime via parentId references.
     */
    nodes: Record<string, BuilderNode>;
    
    /** Currently selected node ID for editing */
    selectedNodeId: string | null;
    
    /** Currently hovered node ID for hover states */
    hoveredNodeId: string | null;
  };
}

// =============================================================================
// 7. SLOT CONSTRAINT TYPES (for Drop Zone Validation)
// =============================================================================

/**
 * Defines what component types are allowed in a specific slot.
 */
export interface SlotConstraint {
  /** Name of the slot */
  name: string;
  /** Display label for the slot */
  label: string;
  /** Component types that can be dropped into this slot */
  accepts: ComponentVariant[];
  /** Maximum number of items (undefined = unlimited) */
  maxItems?: number;
}

/**
 * Registry entry for a section variant.
 * Used to resolve variantId to React component and constraints.
 */
export interface SectionVariantDefinition {
  /** Unique variant identifier */
  id: string;
  /** Display name in the UI */
  name: string;
  /** The sectionType this variant belongs to */
  sectionType: SectionCategory;
  /** Slot definitions for this variant */
  slots: SlotConstraint[];
  /** Thumbnail URL for the variant picker */
  thumbnail?: string;
}

// =============================================================================
// 8. TYPE GUARDS
// =============================================================================

/**
 * Type guard to check if a node is a SectionNode.
 */
export function isSectionNode(node: BuilderNode): node is SectionNode {
  return node.type === 'SECTION';
}

/**
 * Type guard to check if a node is a ComponentNode.
 */
export function isComponentNode(node: BuilderNode): node is ComponentNode {
  return node.type === 'COMPONENT';
}

// =============================================================================
// 9. HELPER TYPES FOR ACTIONS
// =============================================================================

/**
 * Payload for moving a node between slots or reordering within a slot.
 */
export interface MoveNodePayload {
  /** ID of the node being moved */
  nodeId: string;
  /** ID of the target parent section */
  targetParentId: string;
  /** Name of the target slot */
  targetSlotName: string;
  /** Index position within the target slot */
  targetIndex: number;
}

/**
 * Payload for updating node settings (sections) or props (components).
 */
export interface UpdateNodePayload {
  /** ID of the node to update */
  nodeId: string;
  /** Partial data to merge (settings for sections, props for components) */
  data: Partial<SectionSettings> | Partial<ComponentProps>;
}

// =============================================================================
// 10. LEGACY SUPPORT - Will be removed
// =============================================================================

/**
 * @deprecated Use SectionSettings instead. Content is now slot-based.
 */
export type SectionContent = SectionSettings;
