/**
 * Theme Utilities
 * 
 * Shared theming logic for generating CSS variables from branding settings.
 * Used by both SSR renderer and client-side PublicRenderer.
 */

import type { Branding } from '../types';

// =============================================================================
// CSS VARIABLE GENERATION
// =============================================================================

/**
 * CSS variable names used by the theme system.
 */
export const THEME_CSS_VARS = {
  // Colors
  primary: '--color-theme-primary-raw',
  primaryForeground: '--color-theme-primary-foreground-raw',
  background: '--color-theme-background-raw',
  foreground: '--color-theme-foreground-raw',
  // Fonts
  fontHeading: '--font-theme-heading',
  fontBody: '--font-theme-body',
} as const;

/**
 * Generates a complete set of CSS variables from branding settings.
 * Returns an object suitable for use as React inline styles.
 */
export function generateThemeVariables(branding: Branding): Record<string, string> {
  const { colors, typography } = branding;

  return {
    // Colors
    [THEME_CSS_VARS.primary]: colors.primary,
    [THEME_CSS_VARS.primaryForeground]: colors.primaryForeground,
    [THEME_CSS_VARS.background]: colors.background,
    [THEME_CSS_VARS.foreground]: colors.foreground,
    // Fonts
    [THEME_CSS_VARS.fontHeading]: `"${typography.headingFont}", system-ui, sans-serif`,
    [THEME_CSS_VARS.fontBody]: `"${typography.bodyFont}", system-ui, sans-serif`,
  };
}

/**
 * Generates a CSS stylesheet string from branding settings.
 * Used for SSR rendering where inline styles aren't sufficient.
 */
export function generateThemeStylesheet(branding: Branding): string {
  const vars = generateThemeVariables(branding);

  // Build CSS variable declarations
  const cssVarDeclarations = Object.entries(vars)
    .map(([key, value]) => `  ${key}: ${value};`)
    .join('\n');

  return `
:root {
${cssVarDeclarations}
}

/* Theme utility classes */
.bg-theme-primary { background-color: var(${THEME_CSS_VARS.primary}); }
.bg-theme-background { background-color: var(${THEME_CSS_VARS.background}); }

.text-theme-primary { color: var(${THEME_CSS_VARS.primary}); }
.text-theme-foreground { color: var(${THEME_CSS_VARS.foreground}); }
.text-theme-primary-foreground { color: var(${THEME_CSS_VARS.primaryForeground}); }

.font-theme-heading { font-family: var(${THEME_CSS_VARS.fontHeading}); }
.font-theme-body { font-family: var(${THEME_CSS_VARS.fontBody}); }
`;
}

/**
 * Default branding values for fallback.
 */
export const DEFAULT_BRANDING: Branding = {
  colors: {
    primary: '#3b82f6',
    primaryForeground: '#ffffff',
    background: '#ffffff',
    foreground: '#0f172a',
  },
  typography: {
    headingFont: 'Inter',
    bodyFont: 'Inter',
  },
};

/**
 * Merges a partial branding object with defaults, ensuring all fields are populated.
 * Used when loading branding from project settings which may have missing fields.
 */
export function mergeBrandingWithDefaults(partial: Record<string, unknown>): Branding {
  return {
    colors: { ...DEFAULT_BRANDING.colors, ...(partial.colors as Partial<Branding['colors']> ?? {}) },
    typography: { ...DEFAULT_BRANDING.typography, ...(partial.typography as Partial<Branding['typography']> ?? {}) },
  };
}
