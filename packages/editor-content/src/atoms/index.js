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
export { ButtonAtom } from './ButtonAtom';
export { isExternalHref, normalizeUrlHref, resolveLinkTarget, resolvePageHref, } from './link-target';
export { BadgeAtom } from './BadgeAtom';
export { LinkAtom } from './LinkAtom';
export { TextAtom, getTextAtomRenderSpec } from './TextAtom';
export { ImageAtom } from './ImageAtom';
export { VideoAtom } from './VideoAtom';
export { IconAtom } from './IconAtom';
export { DEFAULT_ICON_NAME, getIconifySvgUrl, normalizeIconName } from './iconify';
export { DividerAtom } from './DividerAtom';
export { LogoAtom } from './LogoAtom';
export * from './repeatable';
export * from './options';
import { atomRegistry } from '../types/atom';
/**
 * Mapping of atom types to their React components.
 */
export const ATOM_REGISTRY = Object.fromEntries(Object.entries(atomRegistry).map(([key, entry]) => [key, entry.component]));
