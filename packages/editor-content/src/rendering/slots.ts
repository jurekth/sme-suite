/**
 * Slot Mapping Utilities
 *
 * Centralized logic for mapping slot names to prop names and orientations.
 * Used by both SSR renderer and client-side renderers.
 */

import type { SlotOrientation } from '../definitions/section-definitions';

// Re-export SlotOrientation for backward compatibility
export type { SlotOrientation } from '../definitions/section-definitions';

// =============================================================================
// SLOT NAME TO PROP NAME MAPPING
// =============================================================================

/**
 * Maps slot names (as stored in nodes) to their corresponding prop names.
 * Section components receive slots as props like `bodySlot`, `actionsSlot`, etc.
 * 
 * Example: The "body" slot in node.slots becomes the "bodySlot" prop.
 */
export const SLOT_PROP_MAPPINGS: Record<string, string> = {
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
export function getSlotPropName(slotName: string): string {
  return SLOT_PROP_MAPPINGS[slotName] || `${slotName}Slot`;
}

// =============================================================================
// SLOT ORIENTATION
// =============================================================================

/**
 * Maps slot names to their default orientation.
 * Most slots are vertical (stacked), but some like actions are horizontal.
 */
export const SLOT_ORIENTATIONS: Record<string, SlotOrientation> = {
  // Vertical slots (stacked)
  body: 'vertical',
  header: 'vertical',
  media: 'vertical',
  video: 'vertical',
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
export function getSlotOrientation(slotName: string): SlotOrientation {
  return SLOT_ORIENTATIONS[slotName] || 'vertical';
}

// =============================================================================
// SLOT CONTAINER STYLES
// =============================================================================

/**
 * CSS classes for slot containers based on orientation.
 */
export const SLOT_CONTAINER_CLASSES: Record<SlotOrientation, string> = {
  vertical: 'flex flex-col gap-4',
  horizontal: 'flex flex-row flex-wrap items-center gap-4',
};

/**
 * Gets the CSS classes for a slot container.
 */
export function getSlotContainerClasses(slotName: string): string {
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
export const SLOT_ALLOWED_COMPONENTS: Record<string, string[] | 'all'> = {
  // Text-focused slots
  body: ['text', 'badge', 'text-block'],
  header: ['text', 'badge', 'text-block'],
  
  // Action slots
  actions: ['button', 'link'],
  cta: ['button', 'link'],
  
  // Media slots
  media: ['image', 'video', 'icon'],
  video: ['video', 'image'],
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
export function isComponentAllowedInSlot(
  componentType: string,
  slotName: string
): boolean {
  const allowed = SLOT_ALLOWED_COMPONENTS[slotName];
  
  // If no constraint defined, allow all
  if (!allowed) return true;
  
  // If 'all', allow everything
  if (allowed === 'all') return true;
  
  // Check if component type is in the allowed list
  return allowed.includes(componentType);
}

/**
 * Gets the allowed component types for a slot.
 */
export function getAllowedComponentsForSlot(slotName: string): string[] | 'all' {
  return SLOT_ALLOWED_COMPONENTS[slotName] || 'all';
}
