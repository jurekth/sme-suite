/**
 * Editor Content - Variant Types
 * 
 * Defines the available component and section variants.
 */

// =============================================================================
// COMPONENT VARIANTS (Atoms)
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
  | 'blog-post-meta';

// =============================================================================
// SECTION CATEGORIES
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
