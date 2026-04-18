/**
 * Section Catalog
 * 
 * Defines all available section types and their variants for the section picker.
 * This is the single source of truth for:
 * - What sections are available to add
 * - Section metadata (name, description, icon)
 * - Variant definitions with default content
 * - Slot configurations
 * 
 * IMPORTANT: Slot names MUST match the prop names expected by section components
 * (e.g., 'body' -> bodySlot, 'actions' -> actionsSlot)
 */

import type {
  BuilderNode,
  ComponentNode,
  ComponentVariant,
  SectionCategory,
  SectionNode,
  SlotItemNode,
  StructuredItemType,
} from './types';
import type { LucideIcon } from 'lucide-react';
import {
  Sparkles,
  LayoutGrid,
  MousePointerClick,
  PanelBottom,
  PanelTop,
  FileText,
  Quote,
  BarChart3,
  Building2,
  Newspaper,
} from 'lucide-react';
import { SECTION_REGISTRY } from '@sme-suite/editor-content';


// =============================================================================
// TYPES
// =============================================================================

/**
 * Definition for a section variant in the catalog
 */
export interface SectionVariantCatalog {
  /** Unique variant ID - maps to SECTION_REGISTRY key */
  id: string;
  /** Display name */
  name: string;
  /** Short description for the picker */
  description: string;
  /** Whether this variant is implemented and available */
  implemented: boolean;
  /** Preview thumbnail URL (optional) */
  thumbnail?: string;
  /** Default settings values for new sections of this variant */
  defaultSettings: SectionNode['settings'];
  /** Default slots configuration */
  defaultSlots: Record<string, string[]>;
  /** Opt-in structured slot definitions for this section variant */
  structuredSlots?: Record<string, StructuredSlotCatalog>;
}

export interface StructuredSlotTemplateNode {
  templateKey: string;
  componentType: ComponentVariant;
  props: ComponentNode['props'];
}

export interface StructuredSlotCatalog {
  itemType: StructuredItemType;
  defaultItemCount: number;
  template: StructuredSlotTemplateNode[];
}

/**
 * Definition for a section category in the catalog
 */
export interface SectionCategoryCatalog {
  /** Category identifier */
  id: SectionCategory;
  /** Display name */
  name: string;
  /** Description */
  description: string;
  /** Icon component */
  icon: LucideIcon;
  /** Available variants */
  variants: SectionVariantCatalog[];
}

// =============================================================================
// HELPER: Check if variant is implemented
// =============================================================================

/**
 * Check if a variant ID exists in the SECTION_REGISTRY
 */
function isVariantImplemented(variantId: string): boolean {
  return variantId in SECTION_REGISTRY;
}

// =============================================================================
// SECTION CATALOG DATA
// =============================================================================

export const SECTION_CATALOG: SectionCategoryCatalog[] = [
  // -------------------------------------------------------------------------
  // NAVBAR / HEADER SECTIONS
  // -------------------------------------------------------------------------
  {
    id: 'header',
    name: 'Navigation',
    description: 'Site headers and navigation bars',
    icon: PanelTop,
    variants: [
      {
        id: 'navbar-simple',
        name: 'Simple Navbar',
        description: 'Clean navbar with logo, links, and CTA button',
        implemented: isVariantImplemented('navbar-simple'),
        defaultSettings: {
          sticky: true,
        },
        defaultSlots: {
          logo: [],
          links: [],
          actions: [],
        },
      },
    ],
  },

  // -------------------------------------------------------------------------
  // HERO SECTIONS
  // -------------------------------------------------------------------------
  {
    id: 'hero',
    name: 'Hero',
    description: 'Eye-catching headers to introduce your page',
    icon: Sparkles,
    variants: [
      {
        id: 'hero-centered',
        name: 'Centered Hero',
        description: 'Centered text with call-to-action buttons below',
        implemented: isVariantImplemented('hero-centered'),
        defaultSettings: {
          alignment: 'center',
        },
        defaultSlots: {
          body: [],
          actions: [],
          media: [],
        },
      },
      {
        id: 'hero-split',
        name: 'Split Hero',
        description: 'Text on one side, image or media on the other',
        implemented: isVariantImplemented('hero-split'),
        defaultSettings: {
          alignment: 'left',
          mediaPosition: 'right',
        },
        defaultSlots: {
          body: [],
          actions: [],
          media: [],
        },
      },
      {
        id: 'hero-background',
        name: 'Background Hero',
        description: 'Full-size background image with text overlay',
        implemented: isVariantImplemented('hero-background'),
        defaultSettings: {
          alignment: 'center',
          overlayOpacity: 50,
          overlayColor: 'dark',
          minHeight: 'screen',
        },
        defaultSlots: {
          body: [],
          actions: [],
        },
      },
    ],
  },

  // -------------------------------------------------------------------------
  // FEATURES SECTIONS
  // -------------------------------------------------------------------------
  {
    id: 'features',
    name: 'Features',
    description: 'Showcase your product or service features',
    icon: LayoutGrid,
    variants: [
      {
        id: 'features-grid',
        name: 'Features Grid',
        description: 'Features displayed in a responsive grid layout',
        implemented: isVariantImplemented('features-grid'),
        defaultSettings: {
          columns: 3,
        },
        defaultSlots: {
          header: [],
          items: [],
        },
        structuredSlots: {
          items: {
            itemType: 'feature',
            defaultItemCount: 3,
            template: [
              {
                templateKey: 'feature-icon',
                componentType: 'icon',
                props: { iconName: 'lucide:sparkles', size: 'lg', color: 'primary', strokeWidth: 2 },
              },
              {
                templateKey: 'feature-title',
                componentType: 'text',
                props: { content: 'Feature title', as: 'heading', size: 'L', color: 'default' },
              },
              {
                templateKey: 'feature-body',
                componentType: 'text',
                props: { content: 'Short description of the feature.', as: 'paragraph', size: 'Base', color: 'muted' },
              },
            ],
          },
        },
      },
      {
        id: 'features-list',
        name: 'Features List',
        description: 'Vertical list with alternating layout',
        implemented: isVariantImplemented('features-list'),
        defaultSettings: {},
        defaultSlots: {
          header: [],
          items: [],
        },
        structuredSlots: {
          items: {
            itemType: 'feature',
            defaultItemCount: 3,
            template: [
              {
                templateKey: 'feature-icon',
                componentType: 'icon',
                props: { iconName: 'lucide:sparkles', size: 'lg', color: 'primary', strokeWidth: 2 },
              },
              {
                templateKey: 'feature-title',
                componentType: 'text',
                props: { content: 'Feature title', as: 'heading', size: 'L', color: 'default' },
              },
              {
                templateKey: 'feature-body',
                componentType: 'text',
                props: { content: 'Short description of the feature.', as: 'paragraph', size: 'Base', color: 'muted' },
              },
            ],
          },
        },
      },
    ],
  },

  // -------------------------------------------------------------------------
  // CTA SECTIONS
  // -------------------------------------------------------------------------
  {
    id: 'cta',
    name: 'Call to Action',
    description: 'Encourage visitors to take action',
    icon: MousePointerClick,
    variants: [
      {
        id: 'cta-banner',
        name: 'CTA Banner',
        description: 'Full-width banner with centered text and buttons',
        implemented: isVariantImplemented('cta-banner'),
        defaultSettings: {
          accentBackground: false,
        },
        defaultSlots: {
          body: [],
          actions: [],
        },
      },
      {
        id: 'cta-card',
        name: 'CTA Card',
        description: 'Contained card with prominent action buttons',
        implemented: isVariantImplemented('cta-card'),
        defaultSettings: {},
        defaultSlots: {
          body: [],
          actions: [],
          media: [],
        },
      },
    ],
  },

  // -------------------------------------------------------------------------
  // CONTENT SECTIONS
  // -------------------------------------------------------------------------
  {
    id: 'content',
    name: 'Content',
    description: 'Flexible content areas for text and media',
    icon: FileText,
    variants: [
      {
        id: 'content-text',
        name: 'Text Block',
        description: 'Simple rich text content area',
        implemented: isVariantImplemented('content-text'),
        defaultSettings: {
          maxWidth: 'md',
        },
        defaultSlots: {
          body: [],
        },
      },
      {
        id: 'content-with-image',
        name: 'Content with Image',
        description: 'Text content alongside an image',
        implemented: isVariantImplemented('content-with-image'),
        defaultSettings: {
          imagePosition: 'left',
        },
        defaultSlots: {
          body: [],
          media: [],
          actions: [],
        },
      },
    ],
  },

  // -------------------------------------------------------------------------
  // TESTIMONIALS SECTIONS
  // -------------------------------------------------------------------------
  {
    id: 'testimonials',
    name: 'Testimonials',
    description: 'Showcase customer reviews and social proof',
    icon: Quote,
    variants: [
      {
        id: 'testimonials-grid',
        name: 'Testimonials Grid',
        description: 'Customer testimonials in a responsive grid',
        implemented: isVariantImplemented('testimonials-grid'),
        defaultSettings: {
          columns: 3,
        },
        defaultSlots: {
          header: [],
          items: [],
        },
        structuredSlots: {
          items: {
            itemType: 'testimonial',
            defaultItemCount: 3,
            template: [
              {
                templateKey: 'testimonial-quote',
                componentType: 'text',
                props: { content: '"This product changed our business completely."', as: 'paragraph', size: 'Base', color: 'default' },
              },
              {
                templateKey: 'testimonial-author',
                componentType: 'text',
                props: { content: 'Jane Doe', as: 'heading', size: 'L', color: 'default' },
              },
              {
                templateKey: 'testimonial-role',
                componentType: 'text',
                props: { content: 'CEO, Acme Co.', as: 'paragraph', size: 'Base', color: 'muted' },
              },
            ],
          },
        },
      },
    ],
  },

  // -------------------------------------------------------------------------
  // STATS SECTIONS
  // -------------------------------------------------------------------------
  {
    id: 'stats',
    name: 'Statistics',
    description: 'Display key metrics and numbers',
    icon: BarChart3,
    variants: [
      {
        id: 'stats-row',
        name: 'Stats Row',
        description: 'Horizontal row of key statistics',
        implemented: isVariantImplemented('stats-row'),
        defaultSettings: {
          accentBackground: false,
        },
        defaultSlots: {
          items: [],
        },
      },
    ],
  },

  // -------------------------------------------------------------------------
  // LOGOS SECTIONS
  // -------------------------------------------------------------------------
  {
    id: 'logos',
    name: 'Logo Cloud',
    description: 'Display partner or client logos',
    icon: Building2,
    variants: [
      {
        id: 'logos-cloud',
        name: 'Logo Cloud',
        description: 'Horizontal display of partner/client logos',
        implemented: isVariantImplemented('logos-cloud'),
        defaultSettings: {},
        defaultSlots: {
          header: [],
          items: [],
        },
      },
    ],
  },

  // -------------------------------------------------------------------------
  // FOOTER SECTIONS
  // -------------------------------------------------------------------------
  {
    id: 'footer',
    name: 'Footer',
    description: 'Site footer with navigation and contact info',
    icon: PanelBottom,
    variants: [
      {
        id: 'footer-simple',
        name: 'Simple Footer',
        description: 'Minimal footer with copyright and links',
        implemented: isVariantImplemented('footer-simple'),
        defaultSettings: {},
        defaultSlots: {
          body: [],
          links: [],
        },
      },
      {
        id: 'footer-columns',
        name: 'Column Footer',
        description: 'Multi-column footer with organized link groups',
        implemented: isVariantImplemented('footer-columns'),
        defaultSettings: {},
        defaultSlots: {
          body: [],
          links: [],
          social: [],
          actions: [],
        },
      },
    ],
  },

  // -------------------------------------------------------------------------
  // NEW SECTIONS
  // -------------------------------------------------------------------------
  {
    id: 'pricing',
    name: 'Pricing',
    description: 'Pricing plans and tiered subscriptions',
    icon: LayoutGrid, // You can change this to a better icon if you add it to imports
    variants: [
      {
        id: 'pricing-cards',
        name: 'Pricing Cards',
        description: 'Tiered pricing cards with optional toggle',
        implemented: isVariantImplemented('pricing-cards'),
        defaultSettings: { columns: 3 },
        defaultSlots: { header: [], items: [], toggle: [] },
      },
    ],
  },
  {
    id: 'faq',
    name: 'FAQ',
    description: 'Frequently asked questions',
    icon: FileText,
    variants: [
      {
        id: 'faq-accordion',
        name: 'FAQ Accordion',
        description: 'Expandable questions and answers',
        implemented: isVariantImplemented('faq-accordion'),
        defaultSettings: { twoColumn: false },
        defaultSlots: { header: [], items: [] },
      },
    ],
  },
  {
    id: 'team',
    name: 'Team',
    description: 'Showcase your team members',
    icon: Building2,
    variants: [
      {
        id: 'team-grid',
        name: 'Team Grid',
        description: 'Grid layout of team member profiles',
        implemented: isVariantImplemented('team-grid'),
        defaultSettings: { columns: 3 },
        defaultSlots: { header: [], items: [] },
      },
    ],
  },
  {
    id: 'gallery',
    name: 'Gallery',
    description: 'Image and media galleries',
    icon: LayoutGrid,
    variants: [
      {
        id: 'gallery-grid',
        name: 'Gallery Grid',
        description: 'Masonry or uniform image grid',
        implemented: isVariantImplemented('gallery-grid'),
        defaultSettings: { columns: 3, gap: 'md' },
        defaultSlots: { header: [], items: [] },
      },
    ],
  },
  {
    id: 'contact',
    name: 'Contact',
    description: 'Contact forms and information',
    icon: MousePointerClick,
    variants: [
      {
        id: 'contact-split',
        name: 'Contact Split',
        description: 'Split layout with info and form',
        implemented: isVariantImplemented('contact-split'),
        defaultSettings: { formPosition: 'right' },
        defaultSlots: { info: [], form: [] },
      },
    ],
  },
  {
    id: 'timeline',
    name: 'Timeline',
    description: 'Process steps and history timeline',
    icon: BarChart3,
    variants: [
      {
        id: 'timeline-list',
        name: 'Timeline List',
        description: 'Vertical timeline of events or steps',
        implemented: isVariantImplemented('timeline-list'),
        defaultSettings: { layout: 'left' },
        defaultSlots: { header: [], items: [] },
      },
    ],
  },
  {
    id: 'bento',
    name: 'Bento Grid',
    description: 'Modern bento-box layouts',
    icon: LayoutGrid,
    variants: [
      {
        id: 'bento-grid',
        name: 'Bento Feature Grid',
        description: 'Asymmetric feature display in a bento grid',
        implemented: isVariantImplemented('bento-grid'),
        defaultSettings: {},
        defaultSlots: { header: [], items: [] },
      },
    ],
  },
  {
    id: 'newsletter',
    name: 'Newsletter',
    description: 'Email capture and subscriptions',
    icon: Sparkles,
    variants: [
      {
        id: 'newsletter-section',
        name: 'Newsletter Signup',
        description: 'Clean inline newsletter form',
        implemented: isVariantImplemented('newsletter-section'),
        defaultSettings: { accentBackground: false },
        defaultSlots: { body: [], form: [], disclaimer: [] },
      },
    ],
  },
  {
    id: 'video',
    name: 'Video',
    description: 'Video players and hero trailers',
    icon: Sparkles,
    variants: [
      {
        id: 'video-section',
        name: 'Video Player',
        description: 'Large framed video section',
        implemented: isVariantImplemented('video-section'),
        defaultSettings: {},
        defaultSlots: { header: [], video: [] },
      },
    ],
  },
  {
    id: 'comparison',
    name: 'Comparison',
    description: 'Feature and pricing comparisons',
    icon: LayoutGrid,
    variants: [
      {
        id: 'comparison-table',
        name: 'Comparison Table',
        description: 'Horizontally scrollable comparison table',
        implemented: isVariantImplemented('comparison-table'),
        defaultSettings: {},
        defaultSlots: { header: [], table: [] },
      },
    ],
  },
  {
    id: 'blog',
    name: 'Blog',
    description: 'Article feeds and featured stories',
    icon: Newspaper,
    variants: [
      {
        id: 'blog-grid',
        name: 'Blog Grid',
        description: 'Editorial grid of recent posts',
        implemented: isVariantImplemented('blog-grid'),
        defaultSettings: { columns: 3 },
        defaultSlots: { header: [], items: [] },
      },
      {
        id: 'blog-featured',
        name: 'Featured Blog',
        description: 'Featured story with supporting posts',
        implemented: isVariantImplemented('blog-featured'),
        defaultSettings: {},
        defaultSlots: { header: [], featured: [], items: [] },
      },
    ],
  },
];

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

/**
 * Get all implemented section variants
 */
export function getImplementedVariants(): SectionVariantCatalog[] {
  return SECTION_CATALOG.flatMap(category =>
    category.variants.filter(v => v.implemented)
  );
}

/**
 * Get a specific variant by ID
 */
export function getVariantById(variantId: string): SectionVariantCatalog | undefined {
  for (const category of SECTION_CATALOG) {
    const variant = category.variants.find(v => v.id === variantId);
    if (variant) return variant;
  }
  return undefined;
}

/**
 * Get the category for a variant
 */
export function getCategoryForVariant(variantId: string): SectionCategoryCatalog | undefined {
  return SECTION_CATALOG.find(category =>
    category.variants.some(v => v.id === variantId)
  );
}

/**
 * Get available variants for a section category.
 * Keeps the editor panels aligned with the section picker catalog.
 */
export function getVariantsForSectionType(sectionType: string): Array<{ id: string; name: string }> {
  const category = SECTION_CATALOG.find((entry) => entry.id === sectionType);

  if (!category) {
    return [{ id: 'default', name: 'Default' }];
  }

  return category.variants
    .filter((variant) => variant.implemented)
    .map((variant) => ({
      id: variant.id,
      name: variant.name,
    }));
}

export function getStructuredSlotDefinition(
  variantId: string,
  slotName: string
): StructuredSlotCatalog | undefined {
  return getVariantById(variantId)?.structuredSlots?.[slotName];
}

export function getSlotMode(
  variantId: string,
  slotName: string
): 'basic' | 'structured' {
  return getStructuredSlotDefinition(variantId, slotName) ? 'structured' : 'basic';
}

function cloneSlots(slots: Record<string, string[]>): Record<string, string[]> {
  return Object.fromEntries(
    Object.entries(slots).map(([slotName, childIds]) => [slotName, [...childIds]])
  );
}

/**
 * Generate a unique ID for a new section
 */
function generateId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Create a new SectionNode from a variant definition
 */
export function createSectionFromVariant(variantId: string): SectionNode | null {
  const variant = getVariantById(variantId);
  const category = getCategoryForVariant(variantId);

  if (!variant || !category) {
    console.warn(`[createSectionFromVariant] Variant not found: ${variantId}`);
    return null;
  }

  if (!variant.implemented) {
    console.warn(`[createSectionFromVariant] Variant not implemented: ${variantId}`);
    return null;
  }

  return {
    id: generateId('section'),
    type: 'SECTION',
    parentId: null,
    slotName: null,
    templateKey: null,
    sectionType: category.id,
    variantId: variant.id,
    settings: { ...variant.defaultSettings },
    slots: cloneSlots(variant.defaultSlots),
    structuredSlots: variant.structuredSlots ? {} : undefined,
  };
}

export function createStructuredSlotTemplateNodes(
  parentId: string,
  itemType: StructuredItemType,
  template: StructuredSlotTemplateNode[]
): { itemNode: SlotItemNode; childNodes: ComponentNode[] } {
  const itemNodeId = generateId('template');
  const childNodes: ComponentNode[] = template.map((definition) => ({
    id: generateId(definition.componentType),
    type: 'COMPONENT',
    parentId: itemNodeId,
    slotName: 'content',
    templateKey: definition.templateKey,
    componentType: definition.componentType,
    props: { ...definition.props },
  }));

  return {
    itemNode: {
      id: itemNodeId,
      type: 'SLOT_ITEM',
      parentId,
      slotName: null,
      templateKey: null,
      itemType,
      slots: {
        content: childNodes.map((node) => node.id),
      },
    },
    childNodes,
  };
}

function appendStructuredSlotDefaults(
  section: SectionNode,
  slotName: string,
  definition: StructuredSlotCatalog,
  nodes: BuilderNode[]
) {
  const templateNodes = createStructuredSlotTemplateNodes(section.id, definition.itemType, definition.template);
  section.structuredSlots = {
    ...(section.structuredSlots ?? {}),
    [slotName]: {
      templateItemId: templateNodes.itemNode.id,
      itemType: definition.itemType,
    },
  };

  nodes.push(templateNodes.itemNode, ...templateNodes.childNodes);

  const nodeMap = Object.fromEntries(
    nodes.map((node) => [node.id, node])
  ) as Record<string, BuilderNode>;

  for (let index = 0; index < definition.defaultItemCount; index += 1) {
    const itemNodes = createStructuredItemFromTemplate(
      section.id,
      slotName,
      definition.itemType,
      templateNodes.itemNode,
      nodeMap
    );

    const itemNode = itemNodes[0];
    if (itemNode && itemNode.type === 'SLOT_ITEM') {
      section.slots[slotName] = [...(section.slots[slotName] ?? []), itemNode.id];
    }

    nodes.push(...itemNodes);
    for (const node of itemNodes) {
      nodeMap[node.id] = node;
    }
  }
}

export function createStructuredItemFromTemplate(
  sectionId: string,
  slotName: string,
  itemType: StructuredItemType,
  templateNode: SlotItemNode,
  nodes: Record<string, BuilderNode>
): BuilderNode[] {
  const itemId = generateId('item');
  const childNodes: ComponentNode[] = (templateNode.slots.content ?? [])
    .map((templateChildId) => nodes[templateChildId])
    .filter((node): node is ComponentNode => Boolean(node) && node.type === 'COMPONENT')
    .map((templateChild) => ({
      id: generateId(templateChild.componentType),
      type: 'COMPONENT',
      parentId: itemId,
      slotName: 'content',
      templateKey: templateChild.templateKey ?? null,
      componentType: templateChild.componentType,
      props: { ...templateChild.props },
    }));

  const itemNode: SlotItemNode = {
    id: itemId,
    type: 'SLOT_ITEM',
    parentId: sectionId,
    slotName,
    templateKey: null,
    itemType,
    slots: {
      content: childNodes.map((node) => node.id),
    },
  };

  return [itemNode, ...childNodes];
}

/**
 * Create default components for a new section's slots
 * Returns an array of ComponentNodes to be added with the section
 */
export function createDefaultComponents(section: SectionNode): BuilderNode[] {
  const sectionId = section.id;
  const variantId = section.variantId;
  const components: BuilderNode[] = [];

  // ---------------------------------------------------------------------------
  // NAVBAR / HEADER SECTIONS
  // ---------------------------------------------------------------------------
  if (variantId.startsWith('navbar')) {
    // Logo text
    components.push({
      id: generateId('text'),
      type: 'COMPONENT',
      parentId: sectionId,
      slotName: 'logo',
      componentType: 'text',
      props: {
        content: 'YourBrand',
        as: 'paragraph',
        size: 'Base',
        weight: 'semibold',
        color: 'default',
      },
    });

    // Navigation links
    const navLinks = ['Home', 'Features', 'Pricing', 'About'];
    for (const label of navLinks) {
      components.push({
        id: generateId('link'),
        type: 'COMPONENT',
        parentId: sectionId,
        slotName: 'links',
        componentType: 'link',
        props: {
          label,
          href: '#',
          variant: 'default',
          size: 'sm',
        },
      });
    }

    // CTA button
    components.push({
      id: generateId('btn'),
      type: 'COMPONENT',
      parentId: sectionId,
      slotName: 'actions',
      componentType: 'button',
      props: {
        label: 'Get Started',
        variant: 'primary',
        size: 'sm',
      },
    });
  }

  // ---------------------------------------------------------------------------
  // HERO SECTIONS
  // ---------------------------------------------------------------------------
  if (variantId.startsWith('hero')) {
    // Subtitle badge
    components.push({
      id: generateId('badge'),
      type: 'COMPONENT',
      parentId: sectionId,
      slotName: 'body',
      componentType: 'badge',
      props: {
        label: 'Welcome',
        variant: 'secondary',
        size: 'md',
      },
    });

    // Title text
    components.push({
      id: generateId('text'),
      type: 'COMPONENT',
      parentId: sectionId,
      slotName: 'body',
      componentType: 'text',
      props: {
        content: 'Build Something Amazing',
        as: 'heading',
        size: '2XL',
        color: 'default',
      },
    });

    // Description text
    components.push({
      id: generateId('text'),
      type: 'COMPONENT',
      parentId: sectionId,
      slotName: 'body',
      componentType: 'text',
      props: {
        content: 'Create a professional website for your business in minutes. No coding required.',
        as: 'paragraph',
        size: 'Base',
        color: 'muted',
      },
    });

    // CTA buttons
    components.push({
      id: generateId('btn'),
      type: 'COMPONENT',
      parentId: sectionId,
      slotName: 'actions',
      componentType: 'button',
      props: {
        label: 'Get Started',
        variant: 'primary',
        size: 'lg',
      },
    });

    components.push({
      id: generateId('btn'),
      type: 'COMPONENT',
      parentId: sectionId,
      slotName: 'actions',
      componentType: 'button',
      props: {
        label: 'Learn More',
        variant: 'outline',
        size: 'lg',
      },
    });
  }

  // ---------------------------------------------------------------------------
  // FEATURES SECTIONS
  // ---------------------------------------------------------------------------
  if (variantId.startsWith('features')) {
    // Header text
    components.push({
      id: generateId('text'),
      type: 'COMPONENT',
      parentId: sectionId,
      slotName: 'header',
      componentType: 'text',
      props: {
        content: 'Why Choose Us',
        as: 'heading',
        size: 'XL',
        color: 'default',
      },
    });

    components.push({
      id: generateId('text'),
      type: 'COMPONENT',
      parentId: sectionId,
      slotName: 'header',
      componentType: 'text',
      props: {
        content: 'Everything you need to succeed online',
        as: 'paragraph',
        size: 'Base',
        color: 'muted',
      },
    });

    const structuredSlot = getStructuredSlotDefinition(variantId, 'items');
    if (structuredSlot) {
      appendStructuredSlotDefaults(section, 'items', structuredSlot, components);
    } else {
      for (let i = 0; i < 3; i++) {
        components.push({
          id: generateId('text'),
          type: 'COMPONENT',
          parentId: sectionId,
          slotName: 'items',
          componentType: 'text',
          props: {
            content: `Feature ${i + 1}`,
            as: 'heading',
            size: 'L',
            color: 'default',
          },
        });
      }
    }
  }

  // ---------------------------------------------------------------------------
  // CTA SECTIONS
  // ---------------------------------------------------------------------------
  if (variantId.startsWith('cta')) {
    // Title
    components.push({
      id: generateId('text'),
      type: 'COMPONENT',
      parentId: sectionId,
      slotName: 'body',
      componentType: 'text',
      props: {
        content: 'Ready to Get Started?',
        as: 'heading',
        size: 'XL',
        color: 'default',
      },
    });

    // Description
    components.push({
      id: generateId('text'),
      type: 'COMPONENT',
      parentId: sectionId,
      slotName: 'body',
      componentType: 'text',
      props: {
        content: 'Join thousands of happy customers today.',
        as: 'paragraph',
        size: 'Base',
        color: 'muted',
      },
    });

    // CTA button
    components.push({
      id: generateId('btn'),
      type: 'COMPONENT',
      parentId: sectionId,
      slotName: 'actions',
      componentType: 'button',
      props: {
        label: 'Get Started Now',
        variant: 'primary',
        size: 'lg',
      },
    });
  }

  // ---------------------------------------------------------------------------
  // CONTENT SECTIONS
  // ---------------------------------------------------------------------------
  if (variantId.startsWith('content')) {
    components.push({
      id: generateId('text'),
      type: 'COMPONENT',
      parentId: sectionId,
      slotName: 'body',
      componentType: 'text',
      props: {
        content: 'About Our Company',
        as: 'heading',
        size: 'XL',
        color: 'default',
      },
    });

    components.push({
      id: generateId('text'),
      type: 'COMPONENT',
      parentId: sectionId,
      slotName: 'body',
      componentType: 'text',
      props: {
        content: 'Add your content here. Tell your story and connect with your audience. This is where you can share your mission, values, and what makes your business unique.',
        as: 'paragraph',
        size: 'Base',
        color: 'muted',
      },
    });
  }

  // ---------------------------------------------------------------------------
  // TESTIMONIALS SECTIONS
  // ---------------------------------------------------------------------------
  if (variantId.startsWith('testimonials')) {
    // Header
    components.push({
      id: generateId('text'),
      type: 'COMPONENT',
      parentId: sectionId,
      slotName: 'header',
      componentType: 'text',
      props: {
        content: 'What Our Customers Say',
        as: 'heading',
        size: 'XL',
        color: 'default',
      },
    });

    const structuredSlot = getStructuredSlotDefinition(variantId, 'items');
    if (structuredSlot) {
      appendStructuredSlotDefaults(section, 'items', structuredSlot, components);
    } else {
      const testimonials = [
        { quote: '"This product changed our business completely!"', author: 'Jane Doe, CEO' },
        { quote: '"Outstanding service and support team."', author: 'John Smith, Manager' },
        { quote: '"Highly recommend to anyone looking to grow."', author: 'Sarah Wilson, Founder' },
      ];

      for (const t of testimonials) {
        components.push({
          id: generateId('text'),
          type: 'COMPONENT',
          parentId: sectionId,
          slotName: 'items',
          componentType: 'text',
          props: {
            content: t.quote,
            as: 'paragraph',
            size: 'Base',
            color: 'default',
          },
        });
      }
    }
  }

  // ---------------------------------------------------------------------------
  // STATS SECTIONS
  // ---------------------------------------------------------------------------
  if (variantId.startsWith('stats')) {
    const stats = [
      { number: '10K+', label: 'Customers' },
      { number: '99%', label: 'Uptime' },
      { number: '24/7', label: 'Support' },
      { number: '50+', label: 'Countries' },
    ];

    for (const stat of stats) {
      components.push({
        id: generateId('text'),
        type: 'COMPONENT',
        parentId: sectionId,
        slotName: 'items',
        componentType: 'text',
        props: {
          content: stat.number,
          as: 'heading',
          size: 'L',
          color: 'primary',
        },
      });
    }
  }

  // ---------------------------------------------------------------------------
  // LOGOS SECTIONS
  // ---------------------------------------------------------------------------
  if (variantId.startsWith('logos')) {
    components.push({
      id: generateId('text'),
      type: 'COMPONENT',
      parentId: sectionId,
      slotName: 'header',
      componentType: 'text',
      props: {
        content: 'Trusted by Leading Companies',
        as: 'paragraph',
        size: 'Base',
        color: 'muted',
      },
    });
  }

  // ---------------------------------------------------------------------------
  // FOOTER SECTIONS
  // ---------------------------------------------------------------------------
  if (variantId.startsWith('footer')) {
    components.push({
      id: generateId('text'),
      type: 'COMPONENT',
      parentId: sectionId,
      slotName: 'body',
      componentType: 'text',
      props: {
        content: `© ${new Date().getFullYear()} Your Company`,
        as: 'paragraph',
        size: 'Base',
        color: 'muted',
      },
    });

    // Add some links
    const links = ['Privacy', 'Terms', 'Contact'];
    for (const label of links) {
      components.push({
        id: generateId('link'),
        type: 'COMPONENT',
        parentId: sectionId,
        slotName: 'links',
        componentType: 'link',
        props: {
          label,
          href: '#',
          variant: 'default',
          size: 'sm',
        },
      });
    }
  }

  // ---------------------------------------------------------------------------
  // DEFAULT CONTENT FOR NEW SECTIONS
  // ---------------------------------------------------------------------------

  if (variantId.startsWith('pricing')) {
    components.push({
      id: generateId('text'),
      type: 'COMPONENT',
      parentId: sectionId,
      slotName: 'header',
      componentType: 'text',
      props: {
        content: 'Simple, transparent pricing',
        as: 'heading',
        size: 'XL',
        color: 'default',
      },
    });
    components.push({
      id: generateId('text'),
      type: 'COMPONENT',
      parentId: sectionId,
      slotName: 'header',
      componentType: 'text',
      props: {
        content: 'Choose the plan that fits your stage of growth.',
        as: 'paragraph',
        size: 'Base',
        color: 'muted',
      },
    });
  } else if (variantId.startsWith('faq')) {
    components.push({
      id: generateId('text'),
      type: 'COMPONENT',
      parentId: sectionId,
      slotName: 'header',
      componentType: 'text',
      props: {
        content: 'Frequently Asked Questions',
        as: 'heading',
        size: 'XL',
        color: 'default',
      },
    });
    components.push({
      id: generateId('text'),
      type: 'COMPONENT',
      parentId: sectionId,
      slotName: 'items',
      componentType: 'text',
      props: {
        content: 'How quickly can I launch?',
        as: 'heading',
        size: 'L',
        color: 'default',
      },
    });
    components.push({
      id: generateId('text'),
      type: 'COMPONENT',
      parentId: sectionId,
      slotName: 'items',
      componentType: 'text',
      props: {
        content: 'Most businesses can publish a polished first version in a single afternoon.',
        as: 'paragraph',
        size: 'Base',
        color: 'muted',
      },
    });
  } else if (variantId.startsWith('team')) {
    components.push({
      id: generateId('text'),
      type: 'COMPONENT',
      parentId: sectionId,
      slotName: 'header',
      componentType: 'text',
      props: {
        content: 'Meet Our Team',
        as: 'heading',
        size: 'XL',
        color: 'default',
      },
    });
    components.push({
      id: generateId('text'),
      type: 'COMPONENT',
      parentId: sectionId,
      slotName: 'header',
      componentType: 'text',
      props: {
        content: 'A focused team helping small businesses move faster online.',
        as: 'paragraph',
        size: 'Base',
        color: 'muted',
      },
    });
  } else if (variantId.startsWith('gallery')) {
    components.push({
      id: generateId('text'),
      type: 'COMPONENT',
      parentId: sectionId,
      slotName: 'header',
      componentType: 'text',
      props: {
        content: 'Selected work',
        as: 'heading',
        size: 'XL',
        color: 'default',
      },
    });
    components.push({
      id: generateId('image'),
      type: 'COMPONENT',
      parentId: sectionId,
      slotName: 'items',
      componentType: 'image',
      props: {
        src: 'https://via.placeholder.com/1200x900',
        alt: 'Gallery item',
        aspectRatio: '4/3',
        objectFit: 'cover',
        rounded: 'md',
      },
    });
    components.push({
      id: generateId('image'),
      type: 'COMPONENT',
      parentId: sectionId,
      slotName: 'items',
      componentType: 'image',
      props: {
        src: 'https://via.placeholder.com/1200x900',
        alt: 'Gallery item',
        aspectRatio: '4/3',
        objectFit: 'cover',
        rounded: 'md',
      },
    });
  } else if (variantId.startsWith('contact')) {
    components.push({
      id: generateId('text'),
      type: 'COMPONENT',
      parentId: sectionId,
      slotName: 'info',
      componentType: 'text',
      props: {
        content: 'Let’s plan your next launch',
        as: 'heading',
        size: 'XL',
        color: 'default',
      },
    });
    components.push({
      id: generateId('text'),
      type: 'COMPONENT',
      parentId: sectionId,
      slotName: 'info',
      componentType: 'text',
      props: {
        content: 'Share a few details and we will respond with a tailored setup plan.',
        as: 'paragraph',
        size: 'Base',
        color: 'muted',
      },
    });
    components.push({
      id: generateId('button'),
      type: 'COMPONENT',
      parentId: sectionId,
      slotName: 'form',
      componentType: 'button',
      props: {
        label: 'Book a call',
        variant: 'primary',
        size: 'lg',
      },
    });
  } else if (variantId.startsWith('timeline')) {
    components.push({
      id: generateId('text'),
      type: 'COMPONENT',
      parentId: sectionId,
      slotName: 'header',
      componentType: 'text',
      props: {
        content: 'How the process works',
        as: 'heading',
        size: 'XL',
        color: 'default',
      },
    });
    components.push({
      id: generateId('text'),
      type: 'COMPONENT',
      parentId: sectionId,
      slotName: 'items',
      componentType: 'text',
      props: {
        content: '1. Discover',
        as: 'heading',
        size: 'L',
        color: 'default',
      },
    });
    components.push({
      id: generateId('text'),
      type: 'COMPONENT',
      parentId: sectionId,
      slotName: 'items',
      componentType: 'text',
      props: {
        content: 'We align on goals, audience, and the pages your business actually needs.',
        as: 'paragraph',
        size: 'Base',
        color: 'muted',
      },
    });
  } else if (variantId.startsWith('bento')) {
    components.push({
      id: generateId('text'),
      type: 'COMPONENT',
      parentId: sectionId,
      slotName: 'header',
      componentType: 'text',
      props: {
        content: 'Everything in one operating system',
        as: 'heading',
        size: 'XL',
        color: 'default',
      },
    });
    components.push({
      id: generateId('text'),
      type: 'COMPONENT',
      parentId: sectionId,
      slotName: 'items',
      componentType: 'text',
      props: {
        content: 'Bookings, payments, CRM, and content tools in one place.',
        as: 'paragraph',
        size: 'Base',
        color: 'default',
      },
    });
  } else if (variantId.startsWith('newsletter')) {
    components.push({
      id: generateId('text'),
      type: 'COMPONENT',
      parentId: sectionId,
      slotName: 'body',
      componentType: 'text',
      props: {
        content: 'Stay in the loop',
        as: 'heading',
        size: 'XL',
        color: 'default',
      },
    });
    components.push({
      id: generateId('text'),
      type: 'COMPONENT',
      parentId: sectionId,
      slotName: 'body',
      componentType: 'text',
      props: {
        content: 'Product updates, launch notes, and practical growth ideas.',
        as: 'paragraph',
        size: 'Base',
        color: 'muted',
      },
    });
    components.push({
      id: generateId('button'),
      type: 'COMPONENT',
      parentId: sectionId,
      slotName: 'form',
      componentType: 'button',
      props: {
        label: 'Subscribe',
        variant: 'primary',
        size: 'lg',
      },
    });
    components.push({
      id: generateId('text'),
      type: 'COMPONENT',
      parentId: sectionId,
      slotName: 'disclaimer',
      componentType: 'text',
      props: {
        content: 'No spam. Unsubscribe anytime.',
        as: 'paragraph',
        size: 'SM',
        color: 'muted',
      },
    });
  } else if (variantId.startsWith('video')) {
    components.push({
      id: generateId('text'),
      type: 'COMPONENT',
      parentId: sectionId,
      slotName: 'header',
      componentType: 'text',
      props: {
        content: 'See the product in action',
        as: 'heading',
        size: 'XL',
        color: 'default',
      },
    });
    components.push({
      id: generateId('video'),
      type: 'COMPONENT',
      parentId: sectionId,
      slotName: 'video',
      componentType: 'video',
      props: {
        videoSrc: '',
        videoProvider: 'self-hosted',
        autoplay: false,
        muted: false,
        loop: false,
        controls: true,
        aspectRatio: '16/9',
        rounded: 'md',
      },
    });
  } else if (variantId.startsWith('comparison')) {
    components.push({
      id: generateId('text'),
      type: 'COMPONENT',
      parentId: sectionId,
      slotName: 'header',
      componentType: 'text',
      props: {
        content: 'Compare plans at a glance',
        as: 'heading',
        size: 'XL',
        color: 'default',
      },
    });
    components.push({
      id: generateId('text'),
      type: 'COMPONENT',
      parentId: sectionId,
      slotName: 'table',
      componentType: 'text',
      props: {
        content: 'Feature comparison table goes here.',
        as: 'paragraph',
        size: 'Base',
        color: 'muted',
      },
    });
  } else if (variantId.startsWith('blog')) {
    components.push({
      id: generateId('text'),
      type: 'COMPONENT',
      parentId: sectionId,
      slotName: 'header',
      componentType: 'text',
      props: {
        content: 'From the blog',
        as: 'heading',
        size: 'XL',
        color: 'default',
      },
    });
    components.push({
      id: generateId('text'),
      type: 'COMPONENT',
      parentId: sectionId,
      slotName: 'header',
      componentType: 'text',
      props: {
        content: 'Articles, launch notes, and practical guidance for growing online.',
        as: 'paragraph',
        size: 'Base',
        color: 'muted',
      },
    });
  }

  return components;
}
