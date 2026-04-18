/**
 * Editor Content - Props Types
 * 
 * Defines the props schemas for components and sections.
 */

import type { LocalizedPropValue } from './i18n';

// =============================================================================
// COMPONENT PROPS
// =============================================================================

/**
 * Props schema for components.
 * Uses index signature for flexibility while providing common typed fields.
 */
export interface ComponentProps {
  // Text component props
  content?: LocalizedPropValue;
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
  size?: 'sm' | 'md' | 'lg' | 'L' | 'XL' | '2XL' | '3XL' | 'SM' | 'Base' | 'LG';
  disabled?: boolean;
  openInNewTab?: boolean;
  
  // Image props
  src?: string;
  alt?: LocalizedPropValue;
  aspectRatio?: string;
  objectFit?: string;
  rounded?: string;
  mediaId?: string;
  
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
  strokeWidth?: number;
  
  // Text styling
  weight?: 'normal' | 'medium' | 'semibold' | 'bold';
  align?: 'left' | 'center' | 'right';
  color?: 'default' | 'muted' | 'primary' | 'secondary' | 'accent';
  pretty?: boolean;
  
  // Divider props
  orientation?: 'horizontal' | 'vertical';

  // Form content props
  placeholder?: LocalizedPropValue;
  helpText?: LocalizedPropValue;
  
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
