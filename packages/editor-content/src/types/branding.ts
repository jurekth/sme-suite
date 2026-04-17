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

export type ButtonStyle =
  | 'gradient'        // OKLCH gradient (lighter top, solid bottom)
  | 'flat'            // Solid flat fill, no gradient
  | 'skeuomorphic'    // 3D effect with highlight, shadow, and inset border
  | 'outline'         // Border only with transparent fill
  | 'pill';           // Full-width rounded pill shape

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
  buttonStyle: ButtonStyle;
  spacing: {
    containerPadding: string;
    sectionGap: string;
  };
}
