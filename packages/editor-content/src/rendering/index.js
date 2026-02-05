/**
 * Rendering Utilities
 *
 * Re-exports all shared rendering utilities for use by:
 * - SSR renderer (apps/renderer)
 * - Client-side PublicRenderer (apps/web)
 * - Any other rendering contexts
 */
// Theme utilities
export { TYPE_SCALE_RATIOS, computeTypeScale, isLightColor, deriveForegroundColor, deriveMutedColors, deriveBorderColor, THEME_CSS_VARS, generateThemeVariables, generateThemeStylesheet, DEFAULT_BRANDING, } from './theme';
// Prop mapping utilities
export { mapButtonProps, mapBadgeProps, mapLinkProps, mapTextProps, mapImageProps, mapIconProps, mapDividerProps, mapPropsToAtom, PROP_MAPPERS, } from './map-props';
// Slot utilities
export { SLOT_PROP_MAPPINGS, getSlotPropName, SLOT_ORIENTATIONS, getSlotOrientation, SLOT_CONTAINER_CLASSES, getSlotContainerClasses, SLOT_ALLOWED_COMPONENTS, isComponentAllowedInSlot, getAllowedComponentsForSlot, } from './slots';
