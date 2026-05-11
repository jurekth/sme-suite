import { normalizeProjectFeatures } from "./normalize";
import type {
  ProjectContactSettings,
  ProjectFeatures,
  ProjectSettings,
  ProjectSettingsStorage,
} from "./schema";

export type ProjectSettingsPatch = Partial<ProjectSettings>;
export type ProjectSettingsStoragePatch = Partial<ProjectSettingsStorage>;

export function buildGeneralProjectSettingsPatch(values: {
  description?: string;
}): ProjectSettingsPatch {
  return {
    description: values.description,
  };
}

export function buildContactProjectSettingsPatch(
  contact: ProjectContactSettings,
): ProjectSettingsPatch {
  return {
    contact: {
      email: contact.email,
      phone: contact.phone,
      address: contact.address,
    },
  };
}

export function buildProjectFeaturesPatch(
  currentFeatures: unknown,
  patch: Partial<ProjectFeatures>,
): ProjectSettingsPatch {
  return {
    features: {
      ...normalizeProjectFeatures(currentFeatures),
      ...patch,
    },
  };
}

export function buildBrandingStoragePatch(
  branding: ProjectSettingsStorage["branding"],
): ProjectSettingsStoragePatch {
  return { branding };
}

export function mergeProjectSettingsStorage(
  existing: unknown,
  patch: ProjectSettingsStoragePatch,
): ProjectSettingsStoragePatch {
  const existingRecord =
    existing && typeof existing === "object" && !Array.isArray(existing)
      ? (existing as ProjectSettingsStoragePatch)
      : {};

  return {
    ...existingRecord,
    ...patch,
  };
}
