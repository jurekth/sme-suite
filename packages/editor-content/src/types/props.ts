/**
 * Editor Content - Props Types
 * 
 * Defines the props schemas for components and sections.
 */

// =============================================================================
// COMPONENT PROPS
// =============================================================================

/**
 * Props schema for components.
 * Uses index signature for flexibility while providing common typed fields.
 */
export interface ComponentProps {
  // Text component props
  content?: string;
  as?: 'heading' | 'paragraph' | 'eyebrow';
  title?: string;
  excerpt?: string;
  date?: string;
  category?: string;
  author?: string;
  readTime?: string;
  
  // Button/Link props
  label?: string;
  href?: string;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'default' | 'muted' | 'underline';
  size?: 'sm' | 'md' | 'lg' | 'L' | 'XL' | '2XL' | '3XL' | 'SM' | 'Base' | 'LG';
  
  // Image props
  src?: string;
  alt?: string;
  aspectRatio?: string;
  objectFit?: string;
  rounded?: string;
  mediaId?: string;
  
  // Icon props
  iconName?: string;
  
  // Text styling
  weight?: 'normal' | 'medium' | 'semibold' | 'bold';
  align?: 'left' | 'center' | 'right';
  color?: 'default' | 'muted' | 'primary' | 'accent';
  pretty?: boolean;
  
  // Divider props
  orientation?: 'horizontal' | 'vertical';
  
  // Allow additional component-specific props
  [key: string]: unknown;
}

// =============================================================================
// SECTION SETTINGS
// =============================================================================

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
