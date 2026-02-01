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

import type { SectionCategory, SectionNode, ComponentNode } from './types';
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
} from 'lucide-react';

import { SECTION_REGISTRY } from '@/editor-content';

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
          maxWidth: 'prose',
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
    sectionType: category.id,
    variantId: variant.id,
    settings: { ...variant.defaultSettings },
    slots: { ...variant.defaultSlots },
  };
}

/**
 * Create default components for a new section's slots
 * Returns an array of ComponentNodes to be added with the section
 */
export function createDefaultComponents(
  sectionId: string,
  variantId: string
): ComponentNode[] {
  const components: ComponentNode[] = [];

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

    // Add 3 feature items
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

    // Add sample testimonials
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

  return components;
}
