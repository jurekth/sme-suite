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
export { TextAtom, type TextAtomProps } from './TextAtom';
export { ImageAtom, type ImageAtomProps } from './ImageAtom';
export { IconAtom, type IconAtomProps } from './IconAtom';
export { DividerAtom, type DividerAtomProps } from './DividerAtom';
