/**
 * Theme Utilities
 * 
 * Shared theming logic for generating CSS variables from branding settings.
 * Used by both SSR renderer and client-side PublicRenderer.
 */

import type { Branding, TypeScaleRatio, ButtonStyle } from '../types';

// =============================================================================
// TYPE SCALE
// =============================================================================

/**
 * Type scale ratio values.
 * Constrained to usable range (1.125 - 1.414).
 */
export const TYPE_SCALE_RATIOS: Record<TypeScaleRatio, number> = {
  'compact': 1.125,
  'balanced': 1.200,
  'classic': 1.250,
  'distinct': 1.333,
  'bold': 1.414,
};

/**
 * Computes a modular type scale from a base size and ratio.
 * Returns sizes in rem for responsive scaling.
 */
export function computeTypeScale(baseSize: number, ratio: TypeScaleRatio): Record<string, string> {
  const r = TYPE_SCALE_RATIOS[ratio] || TYPE_SCALE_RATIOS.classic;
  
  // Base size in rem (assuming 16px root)
  const base = baseSize / 16;
  
  return {
    // Smaller sizes (fixed ratios for readability)
    'xs': `${(base * 0.75).toFixed(3)}rem`,
    'sm': `${(base * 0.875).toFixed(3)}rem`,
    'base': `${base.toFixed(3)}rem`,
    'lg': `${(base * 1.125).toFixed(3)}rem`,
    // Larger sizes (computed from ratio)
    'xl': `${(base * r).toFixed(3)}rem`,
    '2xl': `${(base * Math.pow(r, 2)).toFixed(3)}rem`,
    '3xl': `${(base * Math.pow(r, 3)).toFixed(3)}rem`,
    '4xl': `${(base * Math.pow(r, 4)).toFixed(3)}rem`,
    '5xl': `${(base * Math.pow(r, 5)).toFixed(3)}rem`,
    '6xl': `${(base * Math.pow(r, 6)).toFixed(3)}rem`,
    '7xl': `${(base * Math.pow(r, 7)).toFixed(3)}rem`,
  };
}

// =============================================================================
// COLOR UTILITIES
// =============================================================================

/**
 * Determines if a color is "light" (for contrast calculation).
 */
export function isLightColor(hex: string): boolean {
  if (!hex || hex.length < 4) return true;
  
  try {
    const cleanHex = hex.startsWith('#') ? hex.slice(1) : hex;
    const rgb = parseInt(cleanHex, 16);
    const r = (rgb >> 16) & 0xff;
    const g = (rgb >> 8) & 0xff;
    const b = rgb & 0xff;
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return luminance > 0.5;
  } catch {
    return true;
  }
}

/**
 * Derives foreground color based on background luminance.
 */
export function deriveForegroundColor(bgHex: string): string {
  return isLightColor(bgHex) ? '#0f172a' : '#ffffff';
}

/**
 * Derives muted colors from background.
 */
export function deriveMutedColors(bgHex: string): { muted: string; mutedForeground: string } {
  if (isLightColor(bgHex)) {
    return { muted: '#f4f4f5', mutedForeground: '#71717a' };
  }
  return { muted: '#27272a', mutedForeground: '#a1a1aa' };
}

/**
 * Derives border color from background.
 */
export function deriveBorderColor(bgHex: string): string {
  return isLightColor(bgHex) ? '#e4e4e7' : '#3f3f46';
}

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
  secondary: '--color-theme-secondary-raw',
  secondaryForeground: '--color-theme-secondary-foreground-raw',
  accent: '--color-theme-accent-raw',
  accentForeground: '--color-theme-accent-foreground-raw',
  background: '--color-theme-background-raw',
  foreground: '--color-theme-foreground-raw',
  muted: '--color-theme-muted-raw',
  mutedForeground: '--color-theme-muted-foreground-raw',
  border: '--color-theme-border-raw',
  // Layout
  radius: '--radius-theme',
  buttonStyle: '--button-style-theme',
  fontHeading: '--font-theme-heading',
  fontBody: '--font-theme-body',
  containerPadding: '--spacing-theme-container',
  sectionGap: '--spacing-theme-section',
  // Type scale
  textXs: '--text-theme-xs',
  textSm: '--text-theme-sm',
  textBase: '--text-theme-base',
  textLg: '--text-theme-lg',
  textXl: '--text-theme-xl',
  text2xl: '--text-theme-2xl',
  text3xl: '--text-theme-3xl',
  text4xl: '--text-theme-4xl',
  text5xl: '--text-theme-5xl',
  text6xl: '--text-theme-6xl',
  text7xl: '--text-theme-7xl',
} as const;

/**
 * Generates a complete set of CSS variables from branding settings.
 * Returns an object suitable for use as React inline styles.
 */
export function generateThemeVariables(branding: Branding): Record<string, string> {
  const { colors, typography, borderRadius, buttonStyle, spacing } = branding;
  
  // Derive additional colors
  const primaryFg = deriveForegroundColor(colors.primary);
  const secondaryFg = deriveForegroundColor(colors.secondary);
  const accentFg = deriveForegroundColor(colors.accent);
  const { muted, mutedForeground } = deriveMutedColors(colors.background);
  const border = deriveBorderColor(colors.background);

  // Compute type scale
  const typeScale = computeTypeScale(typography.baseSize, typography.typeScale);

  return {
    // Colors
    [THEME_CSS_VARS.primary]: colors.primary,
    [THEME_CSS_VARS.primaryForeground]: primaryFg,
    [THEME_CSS_VARS.secondary]: colors.secondary,
    [THEME_CSS_VARS.secondaryForeground]: secondaryFg,
    [THEME_CSS_VARS.accent]: colors.accent,
    [THEME_CSS_VARS.accentForeground]: accentFg,
    [THEME_CSS_VARS.background]: colors.background,
    [THEME_CSS_VARS.foreground]: colors.foreground,
    [THEME_CSS_VARS.muted]: muted,
    [THEME_CSS_VARS.mutedForeground]: mutedForeground,
    [THEME_CSS_VARS.border]: border,
    // Layout
    [THEME_CSS_VARS.radius]: borderRadius,
    [THEME_CSS_VARS.buttonStyle]: buttonStyle,
    [THEME_CSS_VARS.fontHeading]: `"${typography.headingFont}", system-ui, sans-serif`,
    [THEME_CSS_VARS.fontBody]: `"${typography.bodyFont}", system-ui, sans-serif`,
    [THEME_CSS_VARS.containerPadding]: spacing.containerPadding,
    [THEME_CSS_VARS.sectionGap]: spacing.sectionGap,
    // Type scale
    [THEME_CSS_VARS.textXs]: typeScale['xs']!,
    [THEME_CSS_VARS.textSm]: typeScale['sm']!,
    [THEME_CSS_VARS.textBase]: typeScale['base']!,
    [THEME_CSS_VARS.textLg]: typeScale['lg']!,
    [THEME_CSS_VARS.textXl]: typeScale['xl']!,
    [THEME_CSS_VARS.text2xl]: typeScale['2xl']!,
    [THEME_CSS_VARS.text3xl]: typeScale['3xl']!,
    [THEME_CSS_VARS.text4xl]: typeScale['4xl']!,
    [THEME_CSS_VARS.text5xl]: typeScale['5xl']!,
    [THEME_CSS_VARS.text6xl]: typeScale['6xl']!,
    [THEME_CSS_VARS.text7xl]: typeScale['7xl']!,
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
.bg-theme-secondary { background-color: var(${THEME_CSS_VARS.secondary}); }
.bg-theme-accent { background-color: var(${THEME_CSS_VARS.accent}); }
.bg-theme-background { background-color: var(${THEME_CSS_VARS.background}); }
.bg-theme-muted { background-color: var(${THEME_CSS_VARS.muted}); }

.text-theme-primary { color: var(${THEME_CSS_VARS.primary}); }
.text-theme-foreground { color: var(${THEME_CSS_VARS.foreground}); }
.text-theme-muted-foreground { color: var(${THEME_CSS_VARS.mutedForeground}); }
.text-theme-primary-foreground { color: var(${THEME_CSS_VARS.primaryForeground}); }
.text-theme-secondary-foreground { color: var(${THEME_CSS_VARS.secondaryForeground}); }

.border-theme-border { border-color: var(${THEME_CSS_VARS.border}); }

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
    secondary: '#64748b',
    accent: '#f59e0b',
    background: '#ffffff',
    foreground: '#0f172a',
  },
  typography: {
    headingFont: 'Inter',
    bodyFont: 'Inter',
    baseSize: 16,
    typeScale: 'classic',
  },
  borderRadius: '0.5rem',
  buttonStyle: 'gradient',
  spacing: {
    containerPadding: '2rem',
    sectionGap: '4rem',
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
    borderRadius: (partial.borderRadius as string) ?? DEFAULT_BRANDING.borderRadius,
    buttonStyle: (partial.buttonStyle as ButtonStyle) ?? DEFAULT_BRANDING.buttonStyle,
    spacing: { ...DEFAULT_BRANDING.spacing, ...(partial.spacing as Partial<Branding['spacing']> ?? {}) },
  };
}
