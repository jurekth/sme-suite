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
export { ButtonAtom } from './ButtonAtom';
export { BadgeAtom } from './BadgeAtom';
export { LinkAtom } from './LinkAtom';
export { TextAtom } from './TextAtom';
export { ImageAtom } from './ImageAtom';
export { IconAtom } from './IconAtom';
export { DividerAtom } from './DividerAtom';
import { ButtonAtom } from './ButtonAtom';
import { BadgeAtom } from './BadgeAtom';
import { LinkAtom } from './LinkAtom';
import { TextAtom } from './TextAtom';
import { ImageAtom } from './ImageAtom';
import { IconAtom } from './IconAtom';
import { DividerAtom } from './DividerAtom';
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
    icon: IconAtom,
    divider: DividerAtom,
};
