/**
 * Section Definitions
 *
 * The canonical registry for all section variants. Each definition owns:
 * - variantId, category, name, description
 * - component (React component)
 * - settingsSchema (Zod)
 * - defaultSettings
 * - slots definition (with orientation and allowed atoms)
 * - optional structuredSlots
 * - initialContent (default atoms for new sections)
 * - fields (inspector settings groups)
 *
 * This is the single source of truth — everything else is derived from here.
 */

import { z } from 'zod';
import type { SectionCategory, ComponentVariant, PropField, StructuredItemType } from '../types';

// =============================================================================
// SLOT DEFINITIONS
// =============================================================================

export type SlotOrientation = 'vertical' | 'horizontal';

export interface SlotDefinition {
  name: string;
  label: string;
  orientation: SlotOrientation;
  accepts: ComponentVariant[] | 'all';
  maxItems?: number;
}

// =============================================================================
// STRUCTURED SLOT DEFINITIONS
// =============================================================================

export interface StructuredSlotTemplateNode {
  templateKey: string;
  componentType: ComponentVariant;
  props: Record<string, unknown>;
}

export interface StructuredSlotDefinition {
  itemType: StructuredItemType;
  defaultItemCount: number;
  template: StructuredSlotTemplateNode[];
}

// =============================================================================
// SETTINGS SCHEMAS (reusable Zod schemas for section settings)
// =============================================================================

export const BasicLayoutSettingsSchema = z.object({
  alignment: z.enum(['left', 'center', 'right']).optional(),
  mediaPosition: z.enum(['left', 'right']).optional(),
  columns: z.union([z.string(), z.number()]).optional(),
  accentBackground: z.boolean().optional(),
  maxWidth: z.enum(['sm', 'md', 'lg', 'full']).optional(),
  sticky: z.boolean().optional(),
  imagePosition: z.enum(['left', 'right']).optional(),
  formPosition: z.enum(['left', 'right']).optional(),
  layout: z.enum(['left', 'alternating']).optional(),
  gap: z.enum(['none', 'sm', 'md']).optional(),
  twoColumn: z.boolean().optional(),
  overlayColor: z.enum(['dark', 'light', 'primary']).optional(),
  overlayOpacity: z.number().min(0).max(100).optional(),
  minHeight: z.enum(['screen', 'large', 'medium']).optional(),
  backgroundColor: z.string().optional(),
  backgroundImage: z.string().optional(),
  htmlId: z.string().optional(),

  paddingTop: z.number().optional(),
  paddingBottom: z.number().optional(),
}).passthrough();

// =============================================================================
// SECTION DEFINITION TYPE
// =============================================================================

export interface SectionDefinition<
  TSettings extends z.ZodTypeAny = z.ZodTypeAny,
> {
  variantId: string;
  category: SectionCategory;
  name: string;
  description: string;
  component: React.ComponentType<any>;
  settingsSchema: TSettings;
  defaultSettings: z.infer<TSettings>;
  slots: SlotDefinition[];
  structuredSlots?: Record<string, StructuredSlotDefinition>;
  initialContent: (_sectionId: string) => BuilderNodeInitializer[];
  fields: SectionFieldGroup[];
}

export interface SectionFieldGroup {
  id: string;
  title: string;
  description: string;
  fields: PropField[];
}

export interface BuilderNodeInitializer {
  type: 'SECTION' | 'COMPONENT' | 'SLOT_ITEM';
  componentType?: ComponentVariant;
  slotName: string;
  props?: Record<string, unknown>;
  sectionType?: SectionCategory;
  variantId?: string;
}

// =============================================================================
// COMMON SLOT DEFINITIONS
// =============================================================================

const bodySlot: SlotDefinition = {
  name: 'body',
  label: 'Body',
  orientation: 'vertical',
  accepts: ['text', 'badge'],
};

const headerSlot: SlotDefinition = {
  name: 'header',
  label: 'Header',
  orientation: 'vertical',
  accepts: ['text', 'badge'],
};

const actionsSlot: SlotDefinition = {
  name: 'actions',
  label: 'Actions',
  orientation: 'horizontal',
  accepts: ['button', 'link'],
};

const mediaSlot: SlotDefinition = {
  name: 'media',
  label: 'Media',
  orientation: 'horizontal',
  accepts: ['image', 'video', 'icon'],
};

const logoSlot: SlotDefinition = {
  name: 'logo',
  label: 'Logo',
  orientation: 'horizontal',
  accepts: ['image', 'icon', 'text'],
};

const linksSlot: SlotDefinition = {
  name: 'links',
  label: 'Links',
  orientation: 'horizontal',
  accepts: ['link'],
};

const itemsSlot: SlotDefinition = {
  name: 'items',
  label: 'Items',
  orientation: 'horizontal',
  accepts: 'all',
};

const socialSlot: SlotDefinition = {
  name: 'social',
  label: 'Social',
  orientation: 'horizontal',
  accepts: ['link', 'icon'],
};

// =============================================================================
// SECTION DEFINITIONS REGISTRY
//
// NOTE: This is a pilot implementation with hero sections first.
// Full migration of all sections will follow the same pattern.
// =============================================================================

import { HeroCentered, HeroSplit, HeroBackground } from '../sections/hero';
import { FeaturesGrid, FeaturesList } from '../sections/features';
import { CTABanner, CTACard } from '../sections/cta';
import { ContentText, ContentWithImage } from '../sections/content';
import { FooterSimple, FooterColumns } from '../sections/footer';
import { TestimonialsGrid } from '../sections/testimonials';
import { StatsRow } from '../sections/stats';
import { LogoCloud } from '../sections/logos';
import { NavbarSimple } from '../sections/navbar';
import { PricingCards } from '../sections/pricing';
import { FAQAccordion } from '../sections/faq';
import { TeamGrid } from '../sections/team';
import { GalleryGrid } from '../sections/gallery';
import { ContactSection } from '../sections/contact';
import { TimelineList } from '../sections/timeline';
import { BentoGrid } from '../sections/bento';
import { NewsletterSection } from '../sections/newsletter';
import { VideoSection } from '../sections/video';
import { ComparisonTable } from '../sections/comparison';
import { BlogGrid, BlogFeatured } from '../sections/blog';
// NOTE: Lucide icons are intentionally not imported here.
// Section icons are maintained in the web editor's section catalog for now.
// Future migration will move icon references into section definitions.

export const SECTION_DEFINITIONS = {
  'hero-centered': {
    variantId: 'hero-centered',
    category: 'hero' as SectionCategory,
    name: 'Centered Hero',
    description: 'Eye-catching centered header with headline and CTA',
    component: HeroCentered,
    settingsSchema: BasicLayoutSettingsSchema,
    defaultSettings: { alignment: 'center' },
    slots: [bodySlot, actionsSlot, mediaSlot],
    initialContent: (_sectionId: string) => [
      { type: 'COMPONENT', componentType: 'text', slotName: 'body', props: { content: 'Build Your Online Presence', as: 'heading', size: '3XL', align: 'center' } },
      { type: 'COMPONENT', componentType: 'text', slotName: 'body', props: { content: 'Create a professional website for your business in minutes.', as: 'paragraph', size: 'LG', align: 'center' } },
      { type: 'COMPONENT', componentType: 'button', slotName: 'actions', props: { label: 'Get Started', variant: 'primary', size: 'lg' } },
      { type: 'COMPONENT', componentType: 'button', slotName: 'actions', props: { label: 'Learn More', variant: 'outline', size: 'lg' } },
    ],
    fields: [
      {
        id: 'layout',
        title: 'Layout',
        description: 'Configure the layout of this section',
        fields: [
          { key: 'alignment', label: 'Alignment', type: 'button-group' as const, options: [{ value: 'left', label: 'Left' }, { value: 'center', label: 'Center' }, { value: 'right', label: 'Right' }] },
        ],
      },
    ],
  },

  'hero-split': {
    variantId: 'hero-split',
    category: 'hero' as SectionCategory,
    name: 'Split Hero',
    description: 'Two-column hero with text and media side by side',
    component: HeroSplit,
    settingsSchema: BasicLayoutSettingsSchema,
    defaultSettings: { mediaPosition: 'right' },
    slots: [bodySlot, actionsSlot, mediaSlot],
    initialContent: (_sectionId: string) => [
      { type: 'COMPONENT', componentType: 'text', slotName: 'body', props: { content: 'Build Your Online Presence', as: 'heading', size: '3XL' } },
      { type: 'COMPONENT', componentType: 'text', slotName: 'body', props: { content: 'Create a professional website for your business in minutes.', as: 'paragraph', size: 'LG' } },
      { type: 'COMPONENT', componentType: 'button', slotName: 'actions', props: { label: 'Get Started', variant: 'primary', size: 'lg' } },
      { type: 'COMPONENT', componentType: 'image', slotName: 'media', props: { alt: 'Hero image', aspectRatio: '16/9', rounded: 'lg' } },
    ],
    fields: [
      {
        id: 'layout',
        title: 'Layout',
        description: 'Configure the layout of this section',
        fields: [
          { key: 'mediaPosition', label: 'Image Position', type: 'button-group' as const, options: [{ value: 'left', label: 'Left' }, { value: 'right', label: 'Right' }] },
        ],
      },
    ],
  },

  'hero-background': {
    variantId: 'hero-background',
    category: 'hero' as SectionCategory,
    name: 'Background Hero',
    description: 'Full-width hero with background image overlay',
    component: HeroBackground,
    settingsSchema: BasicLayoutSettingsSchema,
    defaultSettings: { alignment: 'center', overlayColor: 'dark', overlayOpacity: 60 },
    slots: [bodySlot, actionsSlot],
    initialContent: (_sectionId: string) => [
      { type: 'COMPONENT', componentType: 'text', slotName: 'body', props: { content: 'Build Your Online Presence', as: 'heading', size: '3XL', align: 'center' } },
      { type: 'COMPONENT', componentType: 'text', slotName: 'body', props: { content: 'Create a professional website for your business in minutes.', as: 'paragraph', size: 'LG', align: 'center' } },
      { type: 'COMPONENT', componentType: 'button', slotName: 'actions', props: { label: 'Get Started', variant: 'primary', size: 'lg' } },
    ],
    fields: [
      {
        id: 'layout',
        title: 'Layout',
        description: 'Configure the layout of this section',
        fields: [
          { key: 'alignment', label: 'Alignment', type: 'button-group' as const, options: [{ value: 'left', label: 'Left' }, { value: 'center', label: 'Center' }, { value: 'right', label: 'Right' }] },
          { key: 'minHeight', label: 'Height', type: 'select' as const, options: [{ value: 'screen', label: 'Full Screen' }, { value: 'large', label: 'Large' }, { value: 'medium', label: 'Medium' }] },
        ],
      },
      {
        id: 'overlay',
        title: 'Overlay',
        description: 'Configure the background overlay',
        fields: [
          { key: 'overlayColor', label: 'Overlay Color', type: 'select' as const, options: [{ value: 'dark', label: 'Dark' }, { value: 'light', label: 'Light' }, { value: 'primary', label: 'Primary' }] },
          { key: 'overlayOpacity', label: 'Overlay Opacity', type: 'slider' as const, min: 0, max: 100, step: 10 },
        ],
      },
    ],
  },

  // Feature sections
  'features-grid': {
    variantId: 'features-grid',
    category: 'features' as SectionCategory,
    name: 'Features Grid',
    description: 'Grid of feature cards with icons',
    component: FeaturesGrid,
    settingsSchema: BasicLayoutSettingsSchema,
    defaultSettings: { columns: '3' },
    slots: [headerSlot, itemsSlot],
    structuredSlots: {
      items: {
        itemType: 'feature' as StructuredItemType,
        defaultItemCount: 3,
        template: [
          { templateKey: 'feature-icon', componentType: 'icon', props: { name: 'star', size: 'lg', color: 'primary' } },
          { templateKey: 'feature-title', componentType: 'text', props: { content: 'Feature Title', as: 'heading', size: 'L' } },
          { templateKey: 'feature-body', componentType: 'text', props: { content: 'Describe your feature here.', as: 'paragraph' } },
        ],
      },
    },
    initialContent: (_sectionId: string) => [
      { type: 'COMPONENT', componentType: 'text', slotName: 'header', props: { content: 'Features', as: 'heading', size: '2XL', align: 'center' } },
    ],
    fields: [
      {
        id: 'layout',
        title: 'Layout',
        description: 'Configure the layout',
        fields: [
          { key: 'columns', label: 'Columns', type: 'button-group' as const, options: [{ value: '2', label: '2' }, { value: '3', label: '3' }, { value: '4', label: '4' }] },
        ],
      },
    ],
  },

  'features-list': {
    variantId: 'features-list',
    category: 'features' as SectionCategory,
    name: 'Features List',
    description: 'Alternating feature rows with images',
    component: FeaturesList,
    settingsSchema: BasicLayoutSettingsSchema,
    defaultSettings: {},
    slots: [headerSlot, itemsSlot, mediaSlot],
    structuredSlots: {
      items: {
        itemType: 'feature' as StructuredItemType,
        defaultItemCount: 3,
        template: [
          { templateKey: 'feature-icon', componentType: 'icon', props: { name: 'star', size: 'lg', color: 'primary' } },
          { templateKey: 'feature-title', componentType: 'text', props: { content: 'Feature Title', as: 'heading', size: 'L' } },
          { templateKey: 'feature-body', componentType: 'text', props: { content: 'Describe your feature here.', as: 'paragraph' } },
        ],
      },
    },
    initialContent: (_sectionId: string) => [
      { type: 'COMPONENT', componentType: 'text', slotName: 'header', props: { content: 'Features', as: 'heading', size: '2XL', align: 'center' } },
    ],
    fields: [
      {
        id: 'layout',
        title: 'Layout',
        description: 'Configure the layout',
        fields: [
          { key: 'mediaPosition', label: 'Image Position', type: 'button-group' as const, options: [{ value: 'left', label: 'Left' }, { value: 'right', label: 'Right' }] },
        ],
      },
    ],
  },
  // ==========================================================================
  // NAVBAR
  // ==========================================================================
  'navbar-simple': {
    variantId: 'navbar-simple',
    category: 'header' as SectionCategory,
    name: 'Simple Navbar',
    description: 'Clean navbar with logo, links, and CTA button',
    component: NavbarSimple,
    settingsSchema: BasicLayoutSettingsSchema,
    defaultSettings: { sticky: true },
    slots: [logoSlot, linksSlot, actionsSlot],
    initialContent: (_sectionId: string) => [
      { type: 'COMPONENT', componentType: 'logo', slotName: 'logo', props: { text: 'Brand', size: 'Base' } },
      { type: 'COMPONENT', componentType: 'link', slotName: 'links', props: { label: 'Home', href: '#', variant: 'default' } },
      { type: 'COMPONENT', componentType: 'link', slotName: 'links', props: { label: 'About', href: '#', variant: 'default' } },
      { type: 'COMPONENT', componentType: 'link', slotName: 'links', props: { label: 'Contact', href: '#', variant: 'default' } },
      { type: 'COMPONENT', componentType: 'button', slotName: 'actions', props: { label: 'Get Started', variant: 'primary', size: 'md' } },
    ],
    fields: [
      {
        id: 'layout',
        title: 'Layout',
        description: 'Configure navigation options',
        fields: [
          { key: 'sticky', label: 'Sticky', type: 'boolean' as const, description: 'Keep navbar visible on scroll' },
        ],
      },
    ],
  },

  // ==========================================================================
  // CTA
  // ==========================================================================
  'cta-banner': {
    variantId: 'cta-banner',
    category: 'cta' as SectionCategory,
    name: 'CTA Banner',
    description: 'Full-width banner with centered text and buttons',
    component: CTABanner,
    settingsSchema: BasicLayoutSettingsSchema,
    defaultSettings: { accentBackground: false },
    slots: [bodySlot, actionsSlot],
    initialContent: (_sectionId: string) => [
      { type: 'COMPONENT', componentType: 'text', slotName: 'body', props: { content: 'Ready to get started?', as: 'heading', size: '2XL', align: 'center' } },
      { type: 'COMPONENT', componentType: 'text', slotName: 'body', props: { content: 'Join thousands of satisfied customers.', as: 'paragraph', size: 'LG', align: 'center' } },
      { type: 'COMPONENT', componentType: 'button', slotName: 'actions', props: { label: 'Get Started', variant: 'primary', size: 'lg' } },
    ],
    fields: [
      {
        id: 'layout',
        title: 'Layout',
        description: 'Configure section appearance',
        fields: [
          { key: 'accentBackground', label: 'Accent Background', type: 'boolean' as const, description: 'Use accent color for background' },
        ],
      },
    ],
  },

  'cta-card': {
    variantId: 'cta-card',
    category: 'cta' as SectionCategory,
    name: 'CTA Card',
    description: 'Contained card with prominent action buttons',
    component: CTACard,
    settingsSchema: BasicLayoutSettingsSchema,
    defaultSettings: {},
    slots: [bodySlot, actionsSlot, mediaSlot],
    initialContent: (_sectionId: string) => [
      { type: 'COMPONENT', componentType: 'text', slotName: 'body', props: { content: 'Take the next step', as: 'heading', size: '2XL' } },
      { type: 'COMPONENT', componentType: 'text', slotName: 'body', props: { content: 'Start your journey with us today.', as: 'paragraph' } },
      { type: 'COMPONENT', componentType: 'button', slotName: 'actions', props: { label: 'Learn More', variant: 'primary', size: 'md' } },
    ],
    fields: [
      {
        id: 'layout',
        title: 'Layout',
        description: 'Configure section appearance',
        fields: [
          { key: 'mediaPosition', label: 'Image Position', type: 'button-group' as const, options: [{ value: 'left', label: 'Left' }, { value: 'right', label: 'Right' }] },
        ],
      },
    ],
  },

  // ==========================================================================
  // CONTENT
  // ==========================================================================
  'content-text': {
    variantId: 'content-text',
    category: 'content' as SectionCategory,
    name: 'Text Block',
    description: 'Simple rich text content area',
    component: ContentText,
    settingsSchema: BasicLayoutSettingsSchema,
    defaultSettings: { maxWidth: 'md' },
    slots: [bodySlot],
    initialContent: (_sectionId: string) => [
      { type: 'COMPONENT', componentType: 'text', slotName: 'body', props: { content: 'Section heading', as: 'heading', size: '2XL' } },
      { type: 'COMPONENT', componentType: 'text', slotName: 'body', props: { content: 'Write your content here. This is a simple text block section.', as: 'paragraph' } },
    ],
    fields: [
      {
        id: 'layout',
        title: 'Layout',
        description: 'Configure section width',
        fields: [
          { key: 'maxWidth', label: 'Width', type: 'select' as const, options: [{ value: 'sm', label: 'Narrow' }, { value: 'md', label: 'Comfortable' }, { value: 'lg', label: 'Wide' }, { value: 'full', label: 'Full Width' }] },
        ],
      },
    ],
  },

  'content-with-image': {
    variantId: 'content-with-image',
    category: 'content' as SectionCategory,
    name: 'Content with Image',
    description: 'Text content alongside an image',
    component: ContentWithImage,
    settingsSchema: BasicLayoutSettingsSchema,
    defaultSettings: { imagePosition: 'left' },
    slots: [bodySlot, actionsSlot, mediaSlot],
    initialContent: (_sectionId: string) => [
      { type: 'COMPONENT', componentType: 'text', slotName: 'body', props: { content: 'Section heading', as: 'heading', size: '2XL' } },
      { type: 'COMPONENT', componentType: 'text', slotName: 'body', props: { content: 'Supporting text goes here.', as: 'paragraph' } },
      { type: 'COMPONENT', componentType: 'button', slotName: 'actions', props: { label: 'Learn More', variant: 'primary', size: 'md' } },
      { type: 'COMPONENT', componentType: 'image', slotName: 'media', props: { alt: 'Image', aspectRatio: '4/3', rounded: 'lg' } },
    ],
    fields: [
      {
        id: 'layout',
        title: 'Layout',
        description: 'Configure image position',
        fields: [
          { key: 'imagePosition', label: 'Image Position', type: 'button-group' as const, options: [{ value: 'left', label: 'Left' }, { value: 'right', label: 'Right' }] },
        ],
      },
    ],
  },

  // ==========================================================================
  // TESTIMONIALS
  // ==========================================================================
  'testimonials-grid': {
    variantId: 'testimonials-grid',
    category: 'testimonials' as SectionCategory,
    name: 'Testimonials Grid',
    description: 'Customer testimonials in a responsive grid',
    component: TestimonialsGrid,
    settingsSchema: BasicLayoutSettingsSchema,
    defaultSettings: { columns: '3' },
    slots: [headerSlot, itemsSlot],
    structuredSlots: {
      items: {
        itemType: 'testimonial' as StructuredItemType,
        defaultItemCount: 3,
        template: [
          { templateKey: 'testimonial-quote', componentType: 'text', props: { content: '"This product changed our business."', as: 'paragraph', size: 'Base' } },
          { templateKey: 'testimonial-author', componentType: 'text', props: { content: 'Jane Doe', as: 'heading', size: 'L' } },
          { templateKey: 'testimonial-role', componentType: 'text', props: { content: 'CEO, Acme Co.', as: 'paragraph', size: 'SM', color: 'muted' } },
        ],
      },
    },
    initialContent: (_sectionId: string) => [
      { type: 'COMPONENT', componentType: 'text', slotName: 'header', props: { content: 'What our customers say', as: 'heading', size: '2XL', align: 'center' } },
    ],
    fields: [
      {
        id: 'layout',
        title: 'Layout',
        description: 'Configure columns',
        fields: [
          { key: 'columns', label: 'Columns', type: 'button-group' as const, options: [{ value: '2', label: '2' }, { value: '3', label: '3' }] },
        ],
      },
    ],
  },

  // ==========================================================================
  // STATS
  // ==========================================================================
  'stats-row': {
    variantId: 'stats-row',
    category: 'stats' as SectionCategory,
    name: 'Stats Row',
    description: 'Horizontal row of key statistics',
    component: StatsRow,
    settingsSchema: BasicLayoutSettingsSchema,
    defaultSettings: { accentBackground: false },
    slots: [itemsSlot],
    structuredSlots: {
      items: {
        itemType: 'stat' as StructuredItemType,
        defaultItemCount: 4,
        template: [
          { templateKey: 'stat-value', componentType: 'text', props: { content: '10K+', as: 'heading', size: '2XL', color: 'primary' } },
          { templateKey: 'stat-label', componentType: 'text', props: { content: 'Customers', as: 'paragraph', size: 'SM', color: 'muted' } },
        ],
      },
    },
    initialContent: () => [],
    fields: [
      {
        id: 'layout',
        title: 'Layout',
        description: 'Configure section appearance',
        fields: [
          { key: 'accentBackground', label: 'Accent Background', type: 'boolean' as const, description: 'Use accent color for background' },
        ],
      },
    ],
  },

  // ==========================================================================
  // LOGOS
  // ==========================================================================
  'logos-cloud': {
    variantId: 'logos-cloud',
    category: 'logos' as SectionCategory,
    name: 'Logo Cloud',
    description: 'Horizontal display of partner/client logos',
    component: LogoCloud,
    settingsSchema: BasicLayoutSettingsSchema,
    defaultSettings: {},
    slots: [headerSlot, itemsSlot],
    structuredSlots: {
      items: {
        itemType: 'logo' as StructuredItemType,
        defaultItemCount: 5,
        template: [
          { templateKey: 'logo-image', componentType: 'image', props: { alt: 'Partner logo', aspectRatio: '4/1', objectFit: 'contain' } },
        ],
      },
    },
    initialContent: (_sectionId: string) => [
      { type: 'COMPONENT', componentType: 'text', slotName: 'header', props: { content: 'Trusted by', as: 'paragraph', size: 'SM', color: 'muted', align: 'center' } },
    ],
    fields: [],
  },

  // ==========================================================================
  // FOOTER
  // ==========================================================================
  'footer-simple': {
    variantId: 'footer-simple',
    category: 'footer' as SectionCategory,
    name: 'Simple Footer',
    description: 'Minimal footer with copyright and links',
    component: FooterSimple,
    settingsSchema: BasicLayoutSettingsSchema,
    defaultSettings: {},
    slots: [bodySlot, linksSlot],
    initialContent: (_sectionId: string) => [
      { type: 'COMPONENT', componentType: 'text', slotName: 'body', props: { content: '© 2026 Your Company. All rights reserved.', as: 'paragraph', size: 'SM', color: 'muted' } },
      { type: 'COMPONENT', componentType: 'link', slotName: 'links', props: { label: 'Privacy Policy', href: '#', variant: 'muted' } },
      { type: 'COMPONENT', componentType: 'link', slotName: 'links', props: { label: 'Terms of Service', href: '#', variant: 'muted' } },
    ],
    fields: [],
  },

  'footer-columns': {
    variantId: 'footer-columns',
    category: 'footer' as SectionCategory,
    name: 'Column Footer',
    description: 'Multi-column footer with organized link groups',
    component: FooterColumns,
    settingsSchema: BasicLayoutSettingsSchema,
    defaultSettings: {},
    slots: [bodySlot, linksSlot, socialSlot, actionsSlot],
    initialContent: (_sectionId: string) => [
      { type: 'COMPONENT', componentType: 'text', slotName: 'body', props: { content: 'Company Name', as: 'heading', size: 'L' } },
      { type: 'COMPONENT', componentType: 'text', slotName: 'body', props: { content: 'Building the future of small business.', as: 'paragraph', size: 'SM', color: 'muted' } },
      { type: 'COMPONENT', componentType: 'link', slotName: 'links', props: { label: 'Home', href: '#' } },
      { type: 'COMPONENT', componentType: 'link', slotName: 'links', props: { label: 'About', href: '#' } },
      { type: 'COMPONENT', componentType: 'link', slotName: 'links', props: { label: 'Contact', href: '#' } },
      { type: 'COMPONENT', componentType: 'link', slotName: 'social', props: { label: 'Twitter', href: '#' } },
      { type: 'COMPONENT', componentType: 'link', slotName: 'social', props: { label: 'LinkedIn', href: '#' } },
    ],
    fields: [],
  },

  // ==========================================================================
  // PRICING
  // ==========================================================================
  'pricing-cards': {
    variantId: 'pricing-cards',
    category: 'pricing' as SectionCategory,
    name: 'Pricing Cards',
    description: 'Tiered pricing cards with optional toggle',
    component: PricingCards,
    settingsSchema: BasicLayoutSettingsSchema,
    defaultSettings: { columns: '3' },
    slots: [headerSlot, itemsSlot],
    structuredSlots: {
      items: {
        itemType: 'pricing-tier' as StructuredItemType,
        defaultItemCount: 3,
        template: [
          { templateKey: 'tier-name', componentType: 'text', props: { content: 'Starter', as: 'heading', size: 'L' } },
          { templateKey: 'tier-price', componentType: 'text', props: { content: '$9/mo', as: 'heading', size: '2XL', color: 'primary' } },
          { templateKey: 'tier-description', componentType: 'text', props: { content: 'Perfect for getting started.', as: 'paragraph', size: 'Base', color: 'muted' } },
          { templateKey: 'tier-cta', componentType: 'button', props: { label: 'Get Started', variant: 'primary', size: 'md' } },
        ],
      },
    },
    initialContent: (_sectionId: string) => [
      { type: 'COMPONENT', componentType: 'text', slotName: 'header', props: { content: 'Pricing', as: 'heading', size: '2XL', align: 'center' } },
      { type: 'COMPONENT', componentType: 'text', slotName: 'header', props: { content: 'Choose the plan that works for you.', as: 'paragraph', size: 'Base', color: 'muted', align: 'center' } },
    ],
    fields: [
      {
        id: 'layout',
        title: 'Layout',
        description: 'Configure columns',
        fields: [
          { key: 'columns', label: 'Columns', type: 'button-group' as const, options: [{ value: '2', label: '2' }, { value: '3', label: '3' }, { value: '4', label: '4' }] },
        ],
      },
    ],
  },

  // ==========================================================================
  // FAQ
  // ==========================================================================
  'faq-accordion': {
    variantId: 'faq-accordion',
    category: 'faq' as SectionCategory,
    name: 'FAQ Accordion',
    description: 'Expandable questions and answers',
    component: FAQAccordion,
    settingsSchema: BasicLayoutSettingsSchema,
    defaultSettings: { twoColumn: false },
    slots: [headerSlot, itemsSlot],
    structuredSlots: {
      items: {
        itemType: 'faq-item' as StructuredItemType,
        defaultItemCount: 3,
        template: [
          { templateKey: 'faq-question', componentType: 'text', props: { content: 'What is your return policy?', as: 'heading', size: 'L' } },
          { templateKey: 'faq-answer', componentType: 'text', props: { content: 'We offer a 30-day money-back guarantee.', as: 'paragraph', size: 'Base', color: 'muted' } },
        ],
      },
    },
    initialContent: (_sectionId: string) => [
      { type: 'COMPONENT', componentType: 'text', slotName: 'header', props: { content: 'Frequently Asked Questions', as: 'heading', size: '2XL', align: 'center' } },
    ],
    fields: [
      {
        id: 'layout',
        title: 'Layout',
        description: 'Configure layout',
        fields: [
          { key: 'twoColumn', label: 'Two Column', type: 'boolean' as const, description: 'Display FAQ in two columns' },
        ],
      },
    ],
  },

  // ==========================================================================
  // TEAM
  // ==========================================================================
  'team-grid': {
    variantId: 'team-grid',
    category: 'team' as SectionCategory,
    name: 'Team Grid',
    description: 'Grid layout of team member profiles',
    component: TeamGrid,
    settingsSchema: BasicLayoutSettingsSchema,
    defaultSettings: { columns: '3' },
    slots: [headerSlot, itemsSlot],
    structuredSlots: {
      items: {
        itemType: 'team-member' as StructuredItemType,
        defaultItemCount: 3,
        template: [
          { templateKey: 'member-photo', componentType: 'image', props: { alt: 'Team member', aspectRatio: '1/1', objectFit: 'cover', rounded: 'full' } },
          { templateKey: 'member-name', componentType: 'text', props: { content: 'Jane Doe', as: 'heading', size: 'L' } },
          { templateKey: 'member-role', componentType: 'text', props: { content: 'Co-founder', as: 'paragraph', size: 'Base', color: 'muted' } },
        ],
      },
    },
    initialContent: (_sectionId: string) => [
      { type: 'COMPONENT', componentType: 'text', slotName: 'header', props: { content: 'Our Team', as: 'heading', size: '2XL', align: 'center' } },
    ],
    fields: [
      {
        id: 'layout',
        title: 'Layout',
        description: 'Configure columns',
        fields: [
          { key: 'columns', label: 'Columns', type: 'button-group' as const, options: [{ value: '2', label: '2' }, { value: '3', label: '3' }, { value: '4', label: '4' }] },
        ],
      },
    ],
  },

  // ==========================================================================
  // GALLERY
  // ==========================================================================
  'gallery-grid': {
    variantId: 'gallery-grid',
    category: 'gallery' as SectionCategory,
    name: 'Gallery Grid',
    description: 'Masonry or uniform image grid',
    component: GalleryGrid,
    settingsSchema: BasicLayoutSettingsSchema,
    defaultSettings: { columns: '3', gap: 'md' },
    slots: [headerSlot, itemsSlot],
    structuredSlots: {
      items: {
        itemType: 'gallery-item' as StructuredItemType,
        defaultItemCount: 4,
        template: [
          { templateKey: 'gallery-image', componentType: 'image', props: { alt: 'Gallery image', aspectRatio: '4/3', objectFit: 'cover', rounded: 'md' } },
        ],
      },
    },
    initialContent: (_sectionId: string) => [
      { type: 'COMPONENT', componentType: 'text', slotName: 'header', props: { content: 'Gallery', as: 'heading', size: '2XL', align: 'center' } },
    ],
    fields: [
      {
        id: 'layout',
        title: 'Layout',
        description: 'Configure grid',
        fields: [
          { key: 'columns', label: 'Columns', type: 'button-group' as const, options: [{ value: '2', label: '2' }, { value: '3', label: '3' }, { value: '4', label: '4' }] },
          { key: 'gap', label: 'Spacing', type: 'button-group' as const, options: [{ value: 'none', label: 'None' }, { value: 'sm', label: 'S' }, { value: 'md', label: 'M' }] },
        ],
      },
    ],
  },

  // ==========================================================================
  // CONTACT
  // ==========================================================================
  'contact-split': {
    variantId: 'contact-split',
    category: 'contact' as SectionCategory,
    name: 'Contact Split',
    description: 'Split layout with info and form',
    component: ContactSection,
    settingsSchema: BasicLayoutSettingsSchema,
    defaultSettings: { formPosition: 'right' },
    slots: [
      { name: 'info', label: 'Info', orientation: 'vertical' as SlotOrientation, accepts: ['text', 'badge', 'icon'] as ComponentVariant[] },
      { name: 'form', label: 'Form', orientation: 'vertical' as SlotOrientation, accepts: 'all' as const },
    ],
    initialContent: (_sectionId: string) => [
      { type: 'COMPONENT', componentType: 'text', slotName: 'info', props: { content: 'Get in Touch', as: 'heading', size: '2XL' } },
      { type: 'COMPONENT', componentType: 'text', slotName: 'info', props: { content: 'We\'d love to hear from you.', as: 'paragraph', size: 'Base', color: 'muted' } },
    ],
    fields: [
      {
        id: 'layout',
        title: 'Layout',
        description: 'Configure form position',
        fields: [
          { key: 'formPosition', label: 'Form Position', type: 'button-group' as const, options: [{ value: 'left', label: 'Left' }, { value: 'right', label: 'Right' }] },
        ],
      },
    ],
  },

  // ==========================================================================
  // TIMELINE
  // ==========================================================================
  'timeline-list': {
    variantId: 'timeline-list',
    category: 'timeline' as SectionCategory,
    name: 'Timeline List',
    description: 'Vertical timeline of events or steps',
    component: TimelineList,
    settingsSchema: BasicLayoutSettingsSchema,
    defaultSettings: { layout: 'left' },
    slots: [headerSlot, itemsSlot],
    structuredSlots: {
      items: {
        itemType: 'timeline-step' as StructuredItemType,
        defaultItemCount: 3,
        template: [
          { templateKey: 'step-label', componentType: 'text', props: { content: 'Step title', as: 'heading', size: 'L' } },
          { templateKey: 'step-description', componentType: 'text', props: { content: 'Description of this step.', as: 'paragraph', size: 'Base', color: 'muted' } },
        ],
      },
    },
    initialContent: (_sectionId: string) => [
      { type: 'COMPONENT', componentType: 'text', slotName: 'header', props: { content: 'Our Journey', as: 'heading', size: '2XL', align: 'center' } },
    ],
    fields: [
      {
        id: 'layout',
        title: 'Layout',
        description: 'Configure timeline layout',
        fields: [
          { key: 'layout', label: 'Layout', type: 'button-group' as const, options: [{ value: 'left', label: 'Left' }, { value: 'alternating', label: 'Alternating' }] },
        ],
      },
    ],
  },

  // ==========================================================================
  // BENTO
  // ==========================================================================
  'bento-grid': {
    variantId: 'bento-grid',
    category: 'bento' as SectionCategory,
    name: 'Bento Feature Grid',
    description: 'Asymmetric feature display in a bento grid',
    component: BentoGrid,
    settingsSchema: BasicLayoutSettingsSchema,
    defaultSettings: {},
    slots: [headerSlot, itemsSlot],
    initialContent: (_sectionId: string) => [
      { type: 'COMPONENT', componentType: 'text', slotName: 'header', props: { content: 'Features', as: 'heading', size: '2XL', align: 'center' } },
    ],
    fields: [],
  },

  // ==========================================================================
  // NEWSLETTER
  // ==========================================================================
  'newsletter-section': {
    variantId: 'newsletter-section',
    category: 'newsletter' as SectionCategory,
    name: 'Newsletter Signup',
    description: 'Clean inline newsletter form',
    component: NewsletterSection,
    settingsSchema: BasicLayoutSettingsSchema,
    defaultSettings: { accentBackground: false },
    slots: [
      bodySlot,
      { name: 'form', label: 'Form', orientation: 'horizontal' as SlotOrientation, accepts: 'all' as const },
      { name: 'disclaimer', label: 'Disclaimer', orientation: 'vertical' as SlotOrientation, accepts: ['text'] as ComponentVariant[] },
    ],
    initialContent: (_sectionId: string) => [
      { type: 'COMPONENT', componentType: 'text', slotName: 'body', props: { content: 'Stay Updated', as: 'heading', size: '2XL', align: 'center' } },
      { type: 'COMPONENT', componentType: 'text', slotName: 'body', props: { content: 'Get the latest news delivered to your inbox.', as: 'paragraph', size: 'Base', align: 'center', color: 'muted' } },
      { type: 'COMPONENT', componentType: 'text', slotName: 'disclaimer', props: { content: 'We respect your privacy. Unsubscribe at any time.', as: 'paragraph', size: 'SM', color: 'muted', align: 'center' } },
    ],
    fields: [
      {
        id: 'layout',
        title: 'Layout',
        description: 'Configure section appearance',
        fields: [
          { key: 'accentBackground', label: 'Accent Background', type: 'boolean' as const, description: 'Use accent color for background' },
        ],
      },
    ],
  },

  // ==========================================================================
  // VIDEO
  // ==========================================================================
  'video-section': {
    variantId: 'video-section',
    category: 'video' as SectionCategory,
    name: 'Video Player',
    description: 'Large framed video section',
    component: VideoSection,
    settingsSchema: BasicLayoutSettingsSchema,
    defaultSettings: {},
    slots: [headerSlot, { name: 'video', label: 'Video', orientation: 'vertical' as SlotOrientation, accepts: ['video', 'image'] as ComponentVariant[] }],
    initialContent: (_sectionId: string) => [
      { type: 'COMPONENT', componentType: 'text', slotName: 'header', props: { content: 'Watch Our Video', as: 'heading', size: '2XL', align: 'center' } },
    ],
    fields: [],
  },

  // ==========================================================================
  // COMPARISON
  // ==========================================================================
  'comparison-table': {
    variantId: 'comparison-table',
    category: 'comparison' as SectionCategory,
    name: 'Comparison Table',
    description: 'Horizontally scrollable comparison table',
    component: ComparisonTable,
    settingsSchema: BasicLayoutSettingsSchema,
    defaultSettings: {},
    slots: [headerSlot, { name: 'table', label: 'Table', orientation: 'vertical' as SlotOrientation, accepts: 'all' as const }],
    initialContent: (_sectionId: string) => [
      { type: 'COMPONENT', componentType: 'text', slotName: 'header', props: { content: 'Compare Plans', as: 'heading', size: '2XL', align: 'center' } },
    ],
    fields: [],
  },

  // ==========================================================================
  // BLOG
  // ==========================================================================
  'blog-grid': {
    variantId: 'blog-grid',
    category: 'blog' as SectionCategory,
    name: 'Blog Grid',
    description: 'Editorial grid of recent posts',
    component: BlogGrid,
    settingsSchema: BasicLayoutSettingsSchema,
    defaultSettings: { columns: '3' },
    slots: [headerSlot, itemsSlot],
    structuredSlots: {
      items: {
        itemType: 'blog-post' as StructuredItemType,
        defaultItemCount: 3,
        template: [
          { templateKey: 'blog-card', componentType: 'blog-post-card' as ComponentVariant, props: { title: 'Blog Post Title', excerpt: 'A short summary of the article.', category: 'Updates', date: 'Jan 1, 2026', readTime: '5 min read', author: 'Author', href: '#', src: '', alt: 'Blog post cover' } },
        ],
      },
    },
    initialContent: (_sectionId: string) => [
      { type: 'COMPONENT', componentType: 'text', slotName: 'header', props: { content: 'Latest Posts', as: 'heading', size: '2XL', align: 'center' } },
      { type: 'COMPONENT', componentType: 'text', slotName: 'header', props: { content: 'Articles, launch notes, and practical guidance.', as: 'paragraph', size: 'Base', color: 'muted', align: 'center' } },
    ],
    fields: [
      {
        id: 'layout',
        title: 'Layout',
        description: 'Configure columns',
        fields: [
          { key: 'columns', label: 'Columns', type: 'button-group' as const, options: [{ value: '2', label: '2' }, { value: '3', label: '3' }] },
        ],
      },
    ],
  },

  'blog-featured': {
    variantId: 'blog-featured',
    category: 'blog' as SectionCategory,
    name: 'Featured Blog',
    description: 'Featured story with supporting posts',
    component: BlogFeatured,
    settingsSchema: BasicLayoutSettingsSchema,
    defaultSettings: {},
    slots: [headerSlot, { name: 'featured', label: 'Featured', orientation: 'horizontal' as SlotOrientation, accepts: 'all' as const }, itemsSlot],
    structuredSlots: {
      items: {
        itemType: 'blog-post' as StructuredItemType,
        defaultItemCount: 2,
        template: [
          { templateKey: 'blog-card', componentType: 'blog-post-card' as ComponentVariant, props: { title: 'Blog Post Title', excerpt: 'A short summary.', category: 'Updates', date: 'Jan 1, 2026', readTime: '5 min read', author: 'Author', href: '#', src: '', alt: 'Blog post cover' } },
        ],
      },
      featured: {
        itemType: 'blog-post' as StructuredItemType,
        defaultItemCount: 1,
        template: [
          { templateKey: 'featured-card', componentType: 'blog-post-card' as ComponentVariant, props: { title: 'Featured Story', excerpt: 'The main story you want to highlight.', category: 'Featured', date: 'Jan 1, 2026', readTime: '8 min read', author: 'Author', href: '#', src: '', alt: 'Featured post cover' } },
        ],
      },
    },
    initialContent: (_sectionId: string) => [
      { type: 'COMPONENT', componentType: 'text', slotName: 'header', props: { content: 'Featured', as: 'heading', size: '2XL', align: 'center' } },
    ],
    fields: [],
  },
} as const satisfies Record<string, SectionDefinition>;

export type SectionDefinitionKey = keyof typeof SECTION_DEFINITIONS;
export type SectionSettingsMap = {
  [K in SectionDefinitionKey]: z.infer<(typeof SECTION_DEFINITIONS)[K]['settingsSchema']>;
};

/**
 * Get a section definition by variant ID.
 * Returns undefined if not found.
 */
export function getSectionDefinition(variantId: string): SectionDefinition | undefined {
  return SECTION_DEFINITIONS[variantId as SectionDefinitionKey];
}

/**
 * Validate section settings against the Zod schema for a given variant.
 * Returns parsed settings with defaults applied, or raw settings if no schema is found.
 */
export function validateSectionSettings(variantId: string, settings: unknown): Record<string, unknown> {
  const definition = getSectionDefinition(variantId);
  if (definition) {
    return definition.settingsSchema.parse(settings) as Record<string, unknown>;
  }
  return settings as Record<string, unknown>;
}

/**
 * Get the default settings for a section variant.
 * Returns an empty object if the variant is not found.
 */
export function getDefaultSettings(variantId: string): Record<string, unknown> {
  const definition = getSectionDefinition(variantId);
  return definition ? { ...(definition.defaultSettings as Record<string, unknown>) } : {};
}

/**
 * Get the slots for a section variant.
 * Falls back to an empty array if the variant is not defined in SECTION_DEFINITIONS.
 */
export function getSectionSlots(variantId: string): SlotDefinition[] {
  const def = getSectionDefinition(variantId);
  return def ? [...def.slots] : [];
}

/**
 * Get the inspector field groups for a section variant.
 */
export function getSectionFields(variantId: string): SectionFieldGroup[] {
  const def = getSectionDefinition(variantId);
  return def ? [...def.fields] : [];
}
