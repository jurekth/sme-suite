import type { Branding } from "./schema";

export interface DerivedBrandingColors {
  primary: string;
  primaryForeground: string;
  background: string;
  foreground: string;
  secondary: string;
  secondaryForeground: string;
  accent: string;
  accentForeground: string;
  muted: string;
  mutedForeground: string;
  border: string;
}

export interface DerivedBrandingValues {
  colors: DerivedBrandingColors;
  typography: Branding["typography"];
}

function hexToRgb(hex: string): [number, number, number] {
  return [
    Number.parseInt(hex.slice(1, 3), 16),
    Number.parseInt(hex.slice(3, 5), 16),
    Number.parseInt(hex.slice(5, 7), 16),
  ];
}

function rgbToHex([r, g, b]: [number, number, number]): string {
  const toHex = (value: number) =>
    Math.round(Math.max(0, Math.min(255, value))).toString(16).padStart(2, "0");

  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function channelToLinear(value: number): number {
  const normalized = value / 255;
  return normalized <= 0.03928
    ? normalized / 12.92
    : ((normalized + 0.055) / 1.055) ** 2.4;
}

function relativeLuminance(hex: string): number {
  const [rawR, rawG, rawB] = hexToRgb(hex);
  const r = channelToLinear(rawR);
  const g = channelToLinear(rawG);
  const b = channelToLinear(rawB);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastColor(hex: string): string {
  return relativeLuminance(hex) > 0.45 ? "#0f172a" : "#ffffff";
}

function mix(color: string, base: string, amount: number): string {
  const [r1, g1, b1] = hexToRgb(color);
  const [r2, g2, b2] = hexToRgb(base);

  return rgbToHex([
    r1 * amount + r2 * (1 - amount),
    g1 * amount + g2 * (1 - amount),
    b1 * amount + b2 * (1 - amount),
  ]);
}

export function deriveBrandingValues(branding: Branding): DerivedBrandingValues {
  const { primary, background } = branding.colors;
  const foreground = contrastColor(background);

  return {
    colors: {
      primary,
      primaryForeground: contrastColor(primary),
      background,
      foreground,
      secondary: mix(primary, background, 0.12),
      secondaryForeground: foreground,
      accent: mix(primary, background, 0.2),
      accentForeground: foreground,
      muted: mix(foreground, background, 0.08),
      mutedForeground: mix(foreground, background, 0.62),
      border: mix(foreground, background, 0.18),
    },
    typography: branding.typography,
  };
}
