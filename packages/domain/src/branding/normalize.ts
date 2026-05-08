import { DEFAULT_BRANDING } from "./defaults";
import {
  BRANDING_BODY_FONTS,
  BRANDING_HEADING_FONTS,
  HEX_COLOR_PATTERN,
  type Branding,
  type BrandingBodyFont,
  type BrandingHeadingFont,
} from "./schema";

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value);
}

function normalizeHex(value: unknown, fallback: string): string {
  return typeof value === "string" && HEX_COLOR_PATTERN.test(value)
    ? value.toLowerCase()
    : fallback;
}

function normalizeHeadingFont(value: unknown): BrandingHeadingFont {
  return typeof value === "string" &&
    (BRANDING_HEADING_FONTS as readonly string[]).includes(value)
    ? (value as BrandingHeadingFont)
    : DEFAULT_BRANDING.typography.headingFont;
}

function normalizeBodyFont(value: unknown): BrandingBodyFont {
  return typeof value === "string" &&
    (BRANDING_BODY_FONTS as readonly string[]).includes(value)
    ? (value as BrandingBodyFont)
    : DEFAULT_BRANDING.typography.bodyFont;
}

export function normalizeBranding(raw: unknown): Branding {
  const input = isRecord(raw) ? raw : {};
  const colors = isRecord(input.colors) ? input.colors : {};
  const typography = isRecord(input.typography) ? input.typography : {};

  return {
    colors: {
      primary: normalizeHex(colors.primary, DEFAULT_BRANDING.colors.primary),
      background: normalizeHex(colors.background, DEFAULT_BRANDING.colors.background),
    },
    typography: {
      headingFont: normalizeHeadingFont(typography.headingFont),
      bodyFont: normalizeBodyFont(typography.bodyFont),
    },
  };
}
