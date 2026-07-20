import { describe, expect, it } from "bun:test";

import { DEFAULT_BRANDING } from "../branding";
import {
  buildBrandingStoragePatch,
  buildGeneralProjectSettingsPatch,
  normalizeProjectSettings,
  normalizeProjectSettingsStorage,
} from "./index";

describe("Project Settings domain model", () => {
  it("normalizes Project Settings without treating Branding as operational settings", () => {
    const settings = normalizeProjectSettings({
      description: "A bakery",
      branding: DEFAULT_BRANDING,
    });

    expect(settings).toEqual({
      description: "A bakery",
      profile: {},
      contact: {},
    });
  });

  it("keeps Branding only in the storage shape", () => {
    const storage = normalizeProjectSettingsStorage({
      branding: DEFAULT_BRANDING,
    });

    expect(storage.branding).toEqual(DEFAULT_BRANDING);
  });

  it("builds Branding storage patches without copying stale Project Settings", () => {
    expect(buildBrandingStoragePatch(DEFAULT_BRANDING)).toEqual({
      branding: DEFAULT_BRANDING,
    });
  });

  it("preserves onboarding revenue in normalized settings and profile updates", () => {
    const settings = normalizeProjectSettings({
      profile: {
        category: "Residential cleaning",
        revenue: "$1,001 to $5,000",
      },
    });

    expect(settings.profile?.revenue).toBe("$1,001 to $5,000");
    expect(buildGeneralProjectSettingsPatch({ profile: settings.profile })).toMatchObject({
      profile: {
        category: "Residential cleaning",
        revenue: "$1,001 to $5,000",
      },
    });
  });
});
