import { describe, expect, it } from "bun:test";

import { DEFAULT_BRANDING } from "../branding";
import {
  buildBrandingStoragePatch,
  buildProjectFeaturesPatch,
  isProjectFeatureEnabled,
  normalizeProjectFeatures,
  normalizeProjectSettings,
  normalizeProjectSettingsStorage,
} from "./index";

describe("Project Settings domain model", () => {
  it("defaults Project Features to enabled", () => {
    expect(normalizeProjectFeatures(undefined)).toEqual({
      forms: true,
      blog: true,
      ai: true,
    });
  });

  it("normalizes Project Settings without treating Branding as operational settings", () => {
    const settings = normalizeProjectSettings({
      description: "A bakery",
      branding: DEFAULT_BRANDING,
      features: {
        forms: false,
      },
    });

    expect(settings).toEqual({
      description: "A bakery",
      profile: {},
      contact: {},
      features: {
        forms: false,
        blog: true,
        ai: true,
      },
    });
  });

  it("keeps Branding only in the storage shape", () => {
    const storage = normalizeProjectSettingsStorage({
      branding: DEFAULT_BRANDING,
    });

    expect(storage.branding).toEqual(DEFAULT_BRANDING);
    expect(storage.features).toEqual({
      forms: true,
      blog: true,
      ai: true,
    });
  });

  it("builds feature patches without dropping sibling features", () => {
    expect(
      buildProjectFeaturesPatch(
        {
          forms: false,
          blog: true,
          ai: true,
        },
        {
          blog: false,
        },
      ),
    ).toEqual({
      features: {
        forms: false,
        blog: false,
        ai: true,
      },
    });
  });

  it("builds Branding storage patches without copying stale Project Settings", () => {
    expect(buildBrandingStoragePatch(DEFAULT_BRANDING)).toEqual({
      branding: DEFAULT_BRANDING,
    });
  });

  it("answers Project Feature visibility from a full storage object", () => {
    expect(isProjectFeatureEnabled({ features: { forms: false } }, "forms")).toBe(false);
    expect(isProjectFeatureEnabled({ features: { forms: false } }, "blog")).toBe(true);
    expect(isProjectFeatureEnabled({ features: { forms: false } }, "ai")).toBe(true);
  });
});
