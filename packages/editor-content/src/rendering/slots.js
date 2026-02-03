/**
 * Slot Mapping Utilities
 *
 * Centralized logic for mapping slot names to prop names and orientations.
 * Used by both SSR renderer and client-side renderers.
 */
// =============================================================================
// SLOT NAME TO PROP NAME MAPPING
// =============================================================================
/**
 * Maps slot names (as stored in nodes) to their corresponding prop names.
 * Section components receive slots as props like `bodySlot`, `actionsSlot`, etc.
 *
 * Example: The "body" slot in node.slots becomes the "bodySlot" prop.
 */
export const SLOT_PROP_MAPPINGS = {
    body: 'bodySlot',
    actions: 'actionsSlot',
    media: 'mediaSlot',
    header: 'headerSlot',
    items: 'itemsSlot',
    links: 'linksSlot',
    logo: 'logoSlot',
    social: 'socialSlot',
    testimonial: 'testimonialSlot',
    stats: 'statsSlot',
    features: 'featuresSlot',
    cta: 'ctaSlot',
    navigation: 'navigationSlot',
};
/**
 * Gets the prop name for a slot name.
 * Falls back to appending "Slot" if not found in mappings.
 */
export function getSlotPropName(slotName) {
    return SLOT_PROP_MAPPINGS[slotName] || `${slotName}Slot`;
}
/**
 * Maps slot names to their default orientation.
 * Most slots are vertical (stacked), but some like actions are horizontal.
 */
export const SLOT_ORIENTATIONS = {
    // Vertical slots (stacked)
    body: 'vertical',
    header: 'vertical',
    media: 'vertical',
    items: 'vertical',
    testimonial: 'vertical',
    stats: 'vertical',
    features: 'vertical',
    // Horizontal slots (side-by-side)
    actions: 'horizontal',
    links: 'horizontal',
    social: 'horizontal',
    logo: 'horizontal',
    navigation: 'horizontal',
    cta: 'horizontal',
};
/**
 * Gets the orientation for a slot.
 * Defaults to 'vertical' if not found.
 */
export function getSlotOrientation(slotName) {
    return SLOT_ORIENTATIONS[slotName] || 'vertical';
}
// =============================================================================
// SLOT CONTAINER STYLES
// =============================================================================
/**
 * CSS classes for slot containers based on orientation.
 */
export const SLOT_CONTAINER_CLASSES = {
    vertical: 'flex flex-col gap-4',
    horizontal: 'flex flex-row flex-wrap items-center gap-4',
};
/**
 * Gets the CSS classes for a slot container.
 */
export function getSlotContainerClasses(slotName) {
    const orientation = getSlotOrientation(slotName);
    return SLOT_CONTAINER_CLASSES[orientation];
}
// =============================================================================
// SLOT CONSTRAINTS (for validation)
// =============================================================================
/**
 * Default component types allowed in slots.
 * Some slots may have restrictions on what components can be dropped.
 */
export const SLOT_ALLOWED_COMPONENTS = {
    // Text-focused slots
    body: ['text', 'badge'],
    header: ['text', 'badge'],
    // Action slots
    actions: ['button', 'link'],
    cta: ['button', 'link'],
    // Media slots
    media: ['image', 'icon'],
    logo: ['image', 'icon', 'text'],
    // Navigation slots
    links: ['link'],
    navigation: ['link'],
    social: ['link', 'icon'],
    // Multi-purpose slots
    items: 'all',
    testimonial: 'all',
    stats: 'all',
    features: 'all',
};
/**
 * Checks if a component type is allowed in a slot.
 */
export function isComponentAllowedInSlot(componentType, slotName) {
    const allowed = SLOT_ALLOWED_COMPONENTS[slotName];
    // If no constraint defined, allow all
    if (!allowed)
        return true;
    // If 'all', allow everything
    if (allowed === 'all')
        return true;
    // Check if component type is in the allowed list
    return allowed.includes(componentType);
}
/**
 * Gets the allowed component types for a slot.
 */
export function getAllowedComponentsForSlot(slotName) {
    return SLOT_ALLOWED_COMPONENTS[slotName] || 'all';
}
