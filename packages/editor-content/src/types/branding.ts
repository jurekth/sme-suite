/**
 * Editor Content - Type Definitions
 * 
 * Core types for the page builder node system.
 * These types are shared between the editor and any SSR renderer.
 */

// =============================================================================
// BRANDING (Global Theme Context)
// =============================================================================

/**
 * Predefined type scale ratios.
 * Each ratio determines how much larger each heading level is compared to the previous.
 */
export type TypeScaleRatio = 
  | 'compact'    // 1.125 - Tight spacing
  | 'balanced'   // 1.200 - Balanced
  | 'classic'    // 1.250 - Classic (default)
  | 'distinct'   // 1.333 - Clear hierarchy
  | 'bold';      // 1.414 - Strong contrast

/**
 * Global branding settings that apply to the entire site.
 * Injected via CSS variables at the root level for consistent theming.
 */
export interface Branding {
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    foreground: string;
  };
  typography: {
    headingFont: string;
    bodyFont: string;
    baseSize: number;
    typeScale: TypeScaleRatio;
  };
  borderRadius: string;
  spacing: {
    containerPadding: string;
    sectionGap: string;
  };
}
