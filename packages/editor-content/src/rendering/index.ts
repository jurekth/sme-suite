/**
 * Rendering Utilities
 * 
 * Re-exports all shared rendering utilities for use by:
 * - SSR renderer (apps/renderer)
 * - Client-side PublicRenderer (apps/web)
 * - Any other rendering contexts
 */

// Slot utilities
export {
  getSlotPropName,
} from './slots';
