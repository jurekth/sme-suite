/**
 * Editor Content - Atoms
 *
 * Atoms are the smallest building blocks of the page builder.
 * They are the items that users drag into Section slots.
 *
 * Rules for Atoms:
 * 1. NO hardcoded colors - use CSS variables (var(--brand-*))
 * 2. Accept standardized props from the atom node schema
 * 3. Must be self-contained and not depend on parent layout
 * 4. Should handle their own selection/hover states in edit mode
 *
 * Naming Convention:
 * - Files: ComponentNameAtom.tsx (e.g., ButtonAtom.tsx)
 * - Exports: Named export matching component name
 */

export { ButtonAtom, type ButtonAtomProps } from './ButtonAtom';
export {
  isExternalHref,
  normalizeUrlHref,
  resolveLinkTarget,
  resolvePageHref,
  type LinkTargetProps,
  type LinkTargetType,
  type ResolvedLinkTarget,
} from './link-target';
export { BadgeAtom, type BadgeAtomProps } from './BadgeAtom';
export {
  CardsAtom,
  createCardsAtomItem,
  createDefaultCardsAtomFields,
  mergeCardsAtomFields,
  normalizeCardsAtomProps,
  type CardsAtomFieldDefinitions,
  type CardsAtomFieldId,
  type CardsAtomFieldTarget,
  type CardsAtomFields,
  type CardsAtomItem,
  type CardsAtomItemValues,
  type CardsAtomProps,
  type CardsAtomStructuredItem,
  type CardsImageField,
  type CardsImageValue,
  type CardsLinkField,
  type CardsLinkValue,
  type CardsTextField,
  type CardsTextValue,
} from './CardsAtom';
export {
  TestimonialsAtom,
  createDefaultTestimonialsAtomFields,
  createTestimonialsAtomItem,
  mergeTestimonialsAtomFields,
  normalizeTestimonialsAtomProps,
  type TestimonialsAtomFieldDefinitions,
  type TestimonialsAtomFieldId,
  type TestimonialsAtomFieldTarget,
  type TestimonialsAtomFields,
  type TestimonialsAtomItem,
  type TestimonialsAtomItemValues,
  type TestimonialsAtomProps,
  type TestimonialsAtomStructuredItem,
  type TestimonialsImageField,
  type TestimonialsImageValue,
  type TestimonialsTextField,
  type TestimonialsTextValue,
} from './TestimonialsAtom';
export {
  GalleryAtom,
  createDefaultGalleryAtomFields,
  createGalleryAtomItem,
  mergeGalleryAtomFields,
  normalizeGalleryAtomProps,
  type GalleryAtomFieldDefinitions,
  type GalleryAtomFieldId,
  type GalleryAtomFieldTarget,
  type GalleryAtomFields,
  type GalleryAtomItem,
  type GalleryAtomItemValues,
  type GalleryAtomProps,
  type GalleryAtomStructuredItem,
  type GalleryImageField,
  type GalleryImageValue,
  type GalleryTextField,
  type GalleryTextValue,
} from './GalleryAtom';
export { LinkAtom, type LinkAtomProps } from './LinkAtom';
export { TextAtom, getTextAtomRenderSpec, type TextAtomProps, type TextAtomRenderSpec } from './TextAtom';
export { ImageAtom, type ImageAtomProps } from './ImageAtom';
export { VideoAtom, type VideoAtomProps } from './VideoAtom';
export { IconAtom, type IconAtomProps } from './IconAtom';
export { DEFAULT_ICON_NAME, getIconifySvgUrl, normalizeIconName } from './iconify';
export { DividerAtom, type DividerAtomProps } from './DividerAtom';
export { LogoAtom, type LogoAtomProps } from './LogoAtom';
export * from './repeatable';
export * from './options';

import type { ComponentType } from 'react';
import { atomRegistry } from '../types/atom';

/**
 * Mapping of atom types to their React components.
 */
export const ATOM_REGISTRY = Object.fromEntries(
  Object.entries(atomRegistry).map(([key, entry]) => [key, entry.component])
) as Record<string, ComponentType<any>>;

export type AtomRegistryKey = keyof typeof atomRegistry;
