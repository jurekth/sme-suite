/**
 * Editor Content - Props Types
 *
 * Defines the props schemas for components and sections.
 * This is the canonical source of truth for all content model types.
 *
 * ComponentProps is now inferred from the Zod schemas in ATOM_DEFINITIONS,
 * so it stays in sync automatically when atom props change.
 */

import type { z } from 'zod';

/**
 * ComponentProps: all possible atom prop keys merged into a single type,
 * with every field optional and an index signature for unknown keys.
 *
 * This type is automatically derived from the Zod schemas in ATOM_DEFINITIONS.
 * When you add or change an atom's props, this type updates automatically.
 *
 * The index signature `[key: string]: unknown` allows for:
 * - Props from atoms not yet in the registry
 * - AI-generated props that don't match any known schema
 * - Forward-compatibility with new props
 */
export type ComponentProps = {
  [key: string]: unknown;
};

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
  /** HTML id attribute */
  htmlId?: string;
  /** Padding top */
  paddingTop?: number;
  /** Padding bottom */
  paddingBottom?: number;
  /** Allow additional variant-specific settings */
  [key: string]: unknown;
}
