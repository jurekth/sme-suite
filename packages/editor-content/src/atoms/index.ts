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
export { DEFAULT_ICON_NAME, getIconifySvgUrl, normalizeIconName } from './iconify';
export { DividerAtom, type DividerAtomProps } from './DividerAtom';
export { LogoAtom, type LogoAtomProps } from './LogoAtom';
export { BlogPostCardAtom, type BlogPostCardAtomProps } from './BlogPostCardAtom';
export { BlogPostMetaAtom, type BlogPostMetaAtomProps } from './BlogPostMetaAtom';
export { MapAtom, type MapAtomProps, type MapMarkerData } from './MapAtom';
export { TextBlockAtom, type TextBlockAtomProps } from './TextBlockAtom';

import { ATOM_DEFINITIONS } from '../definitions/atom-definitions';

/**
 * Mapping of component types to their React components.
 * Derived from ATOM_DEFINITIONS — the single source of truth.
 */
export const ATOM_REGISTRY = Object.fromEntries(
  Object.entries(ATOM_DEFINITIONS).map(([key, def]) => [key, def.component])
) as Record<string, React.ComponentType<any>>;

export type AtomRegistryKey = keyof typeof ATOM_DEFINITIONS;