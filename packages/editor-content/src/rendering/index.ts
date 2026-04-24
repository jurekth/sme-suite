/**
 * Rendering Utilities
 * 
 * Re-exports all shared rendering utilities for use by:
 * - SSR renderer (apps/renderer)
 * - Client-side PublicRenderer (apps/web)
 * - Any other rendering contexts
 */

// Theme utilities
export {
  TYPE_SCALE_RATIOS,
  computeTypeScale,
  isLightColor,
  deriveForegroundColor,
  deriveMutedColors,
  deriveBorderColor,
  THEME_CSS_VARS,
  generateThemeVariables,
  generateThemeStylesheet,
  DEFAULT_BRANDING,
} from './theme';

// Slot utilities
export {
  getSlotPropName,
} from './slots';
