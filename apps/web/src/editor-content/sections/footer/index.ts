/**
 * Footer Sections
 *
 * Footer sections provide site navigation, contact info, and legal links.
 * Typically appears at the bottom of every page.
 *
 * Variants:
 * - FooterSimple: Minimal footer with copyright and links
 * - FooterColumns: Multi-column with link groups
 *
 * Slots:
 * - body: Logo, copyright, tagline
 * - links: Navigation links
 * - social: Social media icons/links
 * - actions: Newsletter signup, etc.
 */

export { FooterSimple, type FooterSimpleProps } from './FooterSimple';
export { FooterColumns, type FooterColumnsProps } from './FooterColumns';

/**
 * Footer section content schema
 */
export interface FooterContent {
  companyName?: string;
  copyright?: string;
  tagline?: string;
  backgroundColor?: string;
}

/**
 * Slot definitions for footer sections
 */
export const FOOTER_SLOTS = {
  body: {
    name: 'body',
    label: 'Brand Content',
    accepts: ['text', 'image'] as const,
    maxItems: 4,
  },
  links: {
    name: 'links',
    label: 'Navigation Links',
    accepts: ['link', 'text'] as const,
    maxItems: 20,
  },
  social: {
    name: 'social',
    label: 'Social Links',
    accepts: ['link', 'icon'] as const,
    maxItems: 8,
  },
  actions: {
    name: 'actions',
    label: 'Actions',
    accepts: ['button', 'text'] as const,
    maxItems: 4,
  },
} as const;
