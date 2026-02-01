/**
 * Navbar Sections
 *
 * Navigation bar sections for site headers.
 * They typically contain:
 * - Logo/brand text (in 'logo' slot)
 * - Navigation links (in 'links' slot)
 * - Call-to-action buttons (in 'actions' slot)
 *
 * Variants:
 * - NavbarSimple: Clean horizontal navbar with logo, links, and CTA
 */

export { NavbarSimple, type NavbarSimpleProps } from './NavbarSimple';

/**
 * Navbar section content schema
 * All navbar variants share this content structure
 */
export interface NavbarContent {
  sticky?: boolean;
}

/**
 * Slot definitions for navbar sections
 */
export const NAVBAR_SLOTS = {
  logo: {
    name: 'logo',
    label: 'Logo / Brand',
    accepts: ['text', 'image'] as const,
    maxItems: 1,
  },
  links: {
    name: 'links',
    label: 'Navigation Links',
    accepts: ['link'] as const,
    maxItems: 8,
  },
  actions: {
    name: 'actions',
    label: 'Action Buttons',
    accepts: ['button', 'link'] as const,
    maxItems: 2,
  },
} as const;
