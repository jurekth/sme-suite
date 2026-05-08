import { DEFAULT_BRANDING } from "./defaults";
import { deriveBrandingValues } from "./derived-colors";
import { normalizeBranding } from "./normalize";
import type { Branding } from "./schema";

export const BRANDING_THEME_VARS = {
  primary: "--color-theme-primary",
  primaryForeground: "--color-theme-primary-foreground",
  secondary: "--color-theme-secondary",
  secondaryForeground: "--color-theme-secondary-foreground",
  accent: "--color-theme-accent",
  accentForeground: "--color-theme-accent-foreground",
  background: "--color-theme-background",
  foreground: "--color-theme-foreground",
  muted: "--color-theme-muted",
  mutedForeground: "--color-theme-muted-foreground",
  border: "--color-theme-border",
  fontDisplay: "--font-theme-display",
  fontBody: "--font-theme-body",
  radius: "--radius-theme",
} as const;

export function generateBrandingThemeVariables(
  rawBranding: Branding | unknown = DEFAULT_BRANDING,
): Record<string, string> {
  const branding = normalizeBranding(rawBranding);
  const derived = deriveBrandingValues(branding);
  const { colors, typography } = derived;

  return {
    [BRANDING_THEME_VARS.primary]: colors.primary,
    [BRANDING_THEME_VARS.primaryForeground]: colors.primaryForeground,
    [BRANDING_THEME_VARS.secondary]: colors.secondary,
    [BRANDING_THEME_VARS.secondaryForeground]: colors.secondaryForeground,
    [BRANDING_THEME_VARS.accent]: colors.accent,
    [BRANDING_THEME_VARS.accentForeground]: colors.accentForeground,
    [BRANDING_THEME_VARS.background]: colors.background,
    [BRANDING_THEME_VARS.foreground]: colors.foreground,
    [BRANDING_THEME_VARS.muted]: colors.muted,
    [BRANDING_THEME_VARS.mutedForeground]: colors.mutedForeground,
    [BRANDING_THEME_VARS.border]: colors.border,
    [BRANDING_THEME_VARS.fontDisplay]: `"${typography.headingFont}", system-ui, sans-serif`,
    [BRANDING_THEME_VARS.fontBody]: `"${typography.bodyFont}", system-ui, sans-serif`,
    [BRANDING_THEME_VARS.radius]: "0.75rem",
  };
}

export function generateBrandingThemeStylesheet(
  rawBranding: Branding | unknown = DEFAULT_BRANDING,
): string {
  const cssVarDeclarations = Object.entries(generateBrandingThemeVariables(rawBranding))
    .map(([key, value]) => `  ${key}: ${value};`)
    .join("\n");

  return `
:root {
${cssVarDeclarations}
}
`;
}
