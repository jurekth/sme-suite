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
 * Global branding settings that apply to the entire site.
 * Injected via CSS variables at the root level for consistent theming.
 */
export interface Branding {
  colors: {
    primary: string;
    primaryForeground: string;
    background: string;
    foreground: string;
  };
  typography: {
    headingFont: string;
    bodyFont: string;
  };
}
