/**
 * Section Catalog
 *
 * UI catalog for the section picker. Derives section metadata from
 * SECTION_DEFINITIONS (the canonical source of truth) and adds
 * presentation-only data (icons, category groupings).
 *
 * Node creation helpers (createSectionFromVariant, createDefaultComponents)
 * also delegate to SECTION_DEFINITIONS for default content.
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
import {
  SECTION_DEFINITIONS,
  SECTION_REGISTRY,
  type SectionDefinition,
} from '@sme-suite/editor-content';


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
// ICON MAP - presentation-only data not in SECTION_DEFINITIONS
// =============================================================================

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  header: PanelTop,
  hero: Sparkles,
  features: LayoutGrid,
  cta: MousePointerClick,
  content: FileText,
  testimonials: Quote,
  stats: BarChart3,
  logos: Building2,
  footer: PanelBottom,
  pricing: LayoutGrid,
  faq: FileText,
  team: Building2,
  gallery: LayoutGrid,
  contact: MousePointerClick,
  timeline: BarChart3,
  bento: LayoutGrid,
  newsletter: Sparkles,
  video: Sparkles,
  comparison: LayoutGrid,
  blog: Newspaper,
};

// =============================================================================
// HELPER: Derive variant catalog from definition
// =============================================================================

function isVariantImplemented(variantId: string): boolean {
  return variantId in SECTION_REGISTRY;
}

function definitionToVariantCatalog(
  def: SectionDefinition,
): SectionVariantCatalog {
  const structuredSlots: Record<string, StructuredSlotCatalog> | undefined =
    'structuredSlots' in def && def.structuredSlots
      ? Object.fromEntries(
          Object.entries(def.structuredSlots).map(([slotName, slotDef]) => [
            slotName,
            {
              itemType: slotDef.itemType,
              defaultItemCount: slotDef.defaultItemCount,
              template: slotDef.template.map((t) => ({
                templateKey: t.templateKey,
                componentType: t.componentType,
                props: { ...t.props } as ComponentNode['props'],
              })),
            },
          ]),
        )
      : undefined;

  return {
    id: def.variantId,
    name: def.name,
    description: def.description,
    implemented: isVariantImplemented(def.variantId),
    defaultSettings: { ...(def.defaultSettings as Record<string, unknown>) },
    defaultSlots: Object.fromEntries(def.slots.map((s) => [s.name, []])),
    structuredSlots,
  };
}

// =============================================================================
// CATEGORY DEFINITIONS (UI grouping + icons)
// =============================================================================

const CATEGORY_ORDER: { id: string; name: string; description: string }[] = [
  { id: 'header', name: 'Navigation', description: 'Site headers and navigation bars' },
  { id: 'hero', name: 'Hero', description: 'Eye-catching headers to introduce your page' },
  { id: 'features', name: 'Features', description: 'Showcase your product or service features' },
  { id: 'cta', name: 'Call to Action', description: 'Encourage visitors to take action' },
  { id: 'content', name: 'Content', description: 'Flexible content areas for text and media' },
  { id: 'testimonials', name: 'Testimonials', description: 'Showcase customer reviews and social proof' },
  { id: 'stats', name: 'Statistics', description: 'Display key metrics and numbers' },
  { id: 'logos', name: 'Logo Cloud', description: 'Display partner or client logos' },
  { id: 'footer', name: 'Footer', description: 'Site footer with navigation and contact info' },
  { id: 'pricing', name: 'Pricing', description: 'Pricing plans and tiered subscriptions' },
  { id: 'faq', name: 'FAQ', description: 'Frequently asked questions' },
  { id: 'team', name: 'Team', description: 'Showcase your team members' },
  { id: 'gallery', name: 'Gallery', description: 'Image and media galleries' },
  { id: 'contact', name: 'Contact', description: 'Contact forms and information' },
  { id: 'timeline', name: 'Timeline', description: 'Process steps and history timeline' },
  { id: 'bento', name: 'Bento Grid', description: 'Modern bento-box layouts' },
  { id: 'newsletter', name: 'Newsletter', description: 'Email capture and subscriptions' },
  { id: 'video', name: 'Video', description: 'Video players and hero trailers' },
  { id: 'comparison', name: 'Comparison', description: 'Feature and pricing comparisons' },
  { id: 'blog', name: 'Blog', description: 'Article feeds and featured stories' },
];

export const SECTION_CATALOG: SectionCategoryCatalog[] = CATEGORY_ORDER.map(
  (cat) => {
    const variants = Object.values(SECTION_DEFINITIONS)
      .filter((def) => def.category === cat.id)
      .map(definitionToVariantCatalog);

    return {
      id: cat.id as SectionCategory,
      name: cat.name,
      description: cat.description,
      icon: CATEGORY_ICONS[cat.id] ?? LayoutGrid,
      variants,
    };
  },
).filter((cat) => cat.variants.length > 0);

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

/**
 * Get all implemented section variants
 */
export function getImplementedVariants(): SectionVariantCatalog[] {
  return SECTION_CATALOG.flatMap((category) =>
    category.variants.filter((v) => v.implemented),
  );
}

/**
 * Get a specific variant by ID
 */
export function getVariantById(
  variantId: string,
): SectionVariantCatalog | undefined {
  for (const category of SECTION_CATALOG) {
    const variant = category.variants.find((v) => v.id === variantId);
    if (variant) return variant;
  }
  return undefined;
}

/**
 * Get the category for a variant
 */
export function getCategoryForVariant(
  variantId: string,
): SectionCategoryCatalog | undefined {
  return SECTION_CATALOG.find((category) =>
    category.variants.some((v) => v.id === variantId),
  );
}

/**
 * Get available variants for a section category.
 * Keeps the editor panels aligned with the section picker catalog.
 */
export function getVariantsForSectionType(
  sectionType: string,
): Array<{ id: string; name: string }> {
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
  slotName: string,
): StructuredSlotCatalog | undefined {
  return getVariantById(variantId)?.structuredSlots?.[slotName];
}

export function getSlotMode(
  variantId: string,
  slotName: string,
): 'basic' | 'structured' {
  return getStructuredSlotDefinition(variantId, slotName)
    ? 'structured'
    : 'basic';
}

// =============================================================================
// NODE CREATION HELPERS
// =============================================================================

function cloneSlots(slots: Record<string, string[]>): Record<string, string[]> {
  return Object.fromEntries(
    Object.entries(slots).map(([slotName, childIds]) => [
      slotName,
      [...childIds],
    ]),
  );
}

function generateId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Create a new SectionNode from a variant definition.
 * Delegates to SECTION_DEFINITIONS for defaults.
 */
export function createSectionFromVariant(
  variantId: string,
): SectionNode | null {
  const def = SECTION_DEFINITIONS[variantId as keyof typeof SECTION_DEFINITIONS];
  const category =
    CATEGORY_ORDER.find((c) => c.id === def?.category) ??
    (def ? { id: def.category } : undefined);

  if (!def || !category) {
    console.warn(
      `[createSectionFromVariant] Variant not found: ${variantId}`,
    );
    return null;
  }

  if (!isVariantImplemented(variantId)) {
    console.warn(
      `[createSectionFromVariant] Variant not implemented: ${variantId}`,
    );
    return null;
  }

  const structuredSlotsPresent = 'structuredSlots' in def && def.structuredSlots
    ? Object.keys(def.structuredSlots).length > 0
    : false;

  return {
    id: generateId('section'),
    type: 'SECTION',
    parentId: null,
    slotName: null,
    templateKey: null,
    sectionType: def.category as SectionCategory,
    variantId: def.variantId,
    settings: { ...(def.defaultSettings as Record<string, unknown>) },
    slots: cloneSlots(Object.fromEntries(def.slots.map((s) => [s.name, []]))),
    structuredSlots: structuredSlotsPresent ? {} : undefined,
  };
}

export function createStructuredSlotTemplateNodes(
  parentId: string,
  itemType: StructuredItemType,
  template: StructuredSlotTemplateNode[],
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
  nodes: BuilderNode[],
) {
  const templateNodes = createStructuredSlotTemplateNodes(
    section.id,
    definition.itemType,
    definition.template,
  );
  section.structuredSlots = {
    ...(section.structuredSlots ?? {}),
    [slotName]: {
      templateItemId: templateNodes.itemNode.id,
      itemType: definition.itemType,
    },
  };

  nodes.push(templateNodes.itemNode, ...templateNodes.childNodes);

  const nodeMap = Object.fromEntries(
    nodes.map((node) => [node.id, node]),
  ) as Record<string, BuilderNode>;

  for (let index = 0; index < definition.defaultItemCount; index += 1) {
    const itemNodes = createStructuredItemFromTemplate(
      section.id,
      slotName,
      definition.itemType,
      templateNodes.itemNode,
      nodeMap,
    );

    const itemNode = itemNodes[0];
    if (itemNode && itemNode.type === 'SLOT_ITEM') {
      section.slots[slotName] = [
        ...(section.slots[slotName] ?? []),
        itemNode.id,
      ];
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
  nodes: Record<string, BuilderNode>,
): BuilderNode[] {
  const itemId = generateId('item');
  const childNodes: ComponentNode[] = (templateNode.slots.content ?? [])
    .map((templateChildId) => nodes[templateChildId])
    .filter(
      (node): node is ComponentNode =>
        Boolean(node) && node.type === 'COMPONENT',
    )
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
 * Create default components for a new section's slots.
 *
 * Uses SECTION_DEFINITIONS.initialContent() for built-in atoms,
 * then appends structured slot defaults if applicable.
 */
export function createDefaultComponents(section: SectionNode): BuilderNode[] {
  const def = SECTION_DEFINITIONS[
    section.variantId as keyof typeof SECTION_DEFINITIONS
  ] as SectionDefinition | undefined;

  if (!def) {
    console.warn(
      `[createDefaultComponents] No definition for variant: ${section.variantId}`,
    );
    return [];
  }

  const components: BuilderNode[] = [];

  // ---------------------------------------------------------------------------
  // 1. Create atoms from definition's initialContent()
  // ---------------------------------------------------------------------------
  const initializers = def.initialContent(section.id);
  for (const init of initializers) {
    if (init.type === 'COMPONENT' && init.componentType) {
      const componentNode: ComponentNode = {
        id: generateId(init.componentType),
        type: 'COMPONENT',
        parentId: section.id,
        slotName: init.slotName,
        componentType: init.componentType,
        props: { ...(init.props ?? {}) },
      };

      components.push(componentNode);

      if (!section.slots[init.slotName]) {
        section.slots[init.slotName] = [];
      }

      section.slots[init.slotName] = [
        ...section.slots[init.slotName],
        componentNode.id,
      ];
    }
  }

  // ---------------------------------------------------------------------------
  // 2. Create structured slot defaults
  // ---------------------------------------------------------------------------
  if (def.structuredSlots) {
    for (const [slotName, slotDef] of Object.entries(def.structuredSlots)) {
      const catalogSlot: StructuredSlotCatalog = {
        itemType: slotDef.itemType,
        defaultItemCount: slotDef.defaultItemCount,
        template: slotDef.template.map((t) => ({
          templateKey: t.templateKey,
          componentType: t.componentType,
          props: { ...t.props } as ComponentNode['props'],
        })),
      };

      appendStructuredSlotDefaults(section, slotName, catalogSlot, components);
    }
  }

  return components;
}
