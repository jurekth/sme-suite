import { describe, expect, test } from "bun:test";

import {
  DEFAULT_BRANDING,
  deriveBrandingValues,
  generateBrandingThemeVariables,
  normalizeBranding,
} from "./index";

describe("Branding Module", () => {
  test("normalizes to the minimal persisted Branding shape", () => {
    expect(
      normalizeBranding({
        colors: {
          primary: "#2563EB",
          primaryForeground: "#000000",
          background: "#FFFFFF",
          foreground: "#111111",
        },
        typography: {
          headingFont: "Space Grotesk",
          bodyFont: "DM Sans",
        },
      }),
    ).toEqual({
      colors: {
        primary: "#2563eb",
        background: "#ffffff",
      },
      typography: {
        headingFont: "Space Grotesk",
        bodyFont: "DM Sans",
      },
    });
  });

  test("derives required Customer Site colors", () => {
    const derived = deriveBrandingValues(DEFAULT_BRANDING);

    expect(derived.colors.primary).toBe(DEFAULT_BRANDING.colors.primary);
    expect(derived.colors.background).toBe(DEFAULT_BRANDING.colors.background);
    expect(derived.colors.primaryForeground).toMatch(/^#[0-9a-f]{6}$/);
    expect(derived.colors.foreground).toMatch(/^#[0-9a-f]{6}$/);
    expect(derived.colors.border).toMatch(/^#[0-9a-f]{6}$/);
  });

  test("generates theme variables for renderers", () => {
    const vars = generateBrandingThemeVariables(DEFAULT_BRANDING);

    expect(vars["--color-theme-primary"]).toBe(DEFAULT_BRANDING.colors.primary);
    expect(vars["--color-theme-background"]).toBe(DEFAULT_BRANDING.colors.background);
    expect(vars["--color-theme-primary-foreground"]).toBeDefined();
    expect(vars["--font-theme-display"]).toContain(DEFAULT_BRANDING.typography.headingFont);
    expect(vars["--font-theme-body"]).toContain(DEFAULT_BRANDING.typography.bodyFont);
  });
});
