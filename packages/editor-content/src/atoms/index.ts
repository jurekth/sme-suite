/**
 * Editor Content - Atoms
 * 
 * Atoms are the smallest building blocks of the page builder.
 * They are the items that users drag into Section slots.
 * 
 * Rules for Atoms:
 * 1. NO hardcoded colors - use CSS variables (var(--brand-*))
 * 2. Accept standardized props from the ComponentNode.props schema
 * 3. Must be self-contained and not depend on parent layout
 * 4. Should handle their own selection/hover states in edit mode
 * 
 * Naming Convention:
 * - Files: ComponentNameAtom.tsx (e.g., ButtonAtom.tsx)
 * - Exports: Named export matching component name
 */

export { ButtonAtom, type ButtonAtomProps } from './ButtonAtom';
export { BadgeAtom, type BadgeAtomProps } from './BadgeAtom';
export { LinkAtom, type LinkAtomProps } from './LinkAtom';
export { TextAtom, type TextAtomProps, type HeadingSize, type ParagraphSize, type EyebrowSize } from './TextAtom';
export { ImageAtom, type ImageAtomProps } from './ImageAtom';
export { VideoAtom, type VideoAtomProps } from './VideoAtom';
export { IconAtom, type IconAtomProps } from './IconAtom';
export { DEFAULT_ICON_NAME, getIconifyJsonUrl, getIconifySvgUrl, normalizeIconName } from './iconify';
export { DividerAtom, type DividerAtomProps } from './DividerAtom';
export { BlogPostCardAtom, type BlogPostCardAtomProps } from './BlogPostCardAtom';
export { BlogPostMetaAtom, type BlogPostMetaAtomProps } from './BlogPostMetaAtom';

import { ButtonAtom } from './ButtonAtom';
import { BadgeAtom } from './BadgeAtom';
import { LinkAtom } from './LinkAtom';
import { TextAtom } from './TextAtom';
import { ImageAtom } from './ImageAtom';
import { VideoAtom } from './VideoAtom';
import { IconAtom } from './IconAtom';
import { DividerAtom } from './DividerAtom';
import { BlogPostCardAtom } from './BlogPostCardAtom';
import { BlogPostMetaAtom } from './BlogPostMetaAtom';

/**
 * Mapping of component types to their React components.
 * Used by the SectionRenderer to resolve component nodes.
 */
export const ATOM_REGISTRY = {
  button: ButtonAtom,
  badge: BadgeAtom,
  link: LinkAtom,
  text: TextAtom,
  image: ImageAtom,
  video: VideoAtom,
  icon: IconAtom,
  divider: DividerAtom,
  'blog-post-card': BlogPostCardAtom,
  'blog-post-meta': BlogPostMetaAtom,
} as const;

export type AtomRegistryKey = keyof typeof ATOM_REGISTRY;
