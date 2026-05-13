import { normalizeProjectFeatures } from "./normalize";
import type {
  ProjectContactSettings,
  ProjectFeatures,
  ProjectProfileSettings,
  ProjectSettings,
  ProjectSettingsStorage,
} from "./schema";

export type ProjectSettingsPatch = Partial<ProjectSettings>;
export type ProjectSettingsStoragePatch = Partial<ProjectSettingsStorage>;

type ProjectProfileFormValues = {
  category?: string;
  audience?: string;
  location?: string;
  offerings?: string;
  goals?: string;
};

function trimOrUndefined(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

function splitMultilineList(value: string | string[] | undefined): string[] {
  if (Array.isArray(value)) {
    return value.map((item) => item.trim()).filter(Boolean);
  }

  return (value ?? "")
    .split(/\r?\n/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function buildProjectProfilePatch(
  profile: ProjectProfileSettings | ProjectProfileFormValues,
): ProjectProfileSettings {
  return {
    category: trimOrUndefined(profile.category),
    audience: trimOrUndefined(profile.audience),
    location: trimOrUndefined(profile.location),
    offerings: splitMultilineList(profile.offerings),
    goals: splitMultilineList(profile.goals),
  };
}

export function buildGeneralProjectSettingsPatch(values: {
  description?: string;
  profile?: ProjectProfileSettings | ProjectProfileFormValues;
}): ProjectSettingsPatch {
  return {
    description: values.description,
    ...(values.profile ? { profile: buildProjectProfilePatch(values.profile) } : {}),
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
