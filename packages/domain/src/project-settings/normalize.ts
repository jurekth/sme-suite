import { DEFAULT_BRANDING, normalizeBranding } from "../branding";
import {
  DEFAULT_PROJECT_FEATURES,
  DEFAULT_PROJECT_SETTINGS,
} from "./defaults";
import {
  ProjectContactSettingsSchema,
  ProjectFeaturesSchema,
  ProjectProfileSettingsSchema,
  ProjectSettingsSchema,
  ProjectSettingsStorageSchema,
  type ProjectContactSettings,
  type ProjectFeatures,
  type ProjectProfileSettings,
  type ProjectSettings,
  type ProjectSettingsStorage,
} from "./schema";

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value && typeof value === "object" && !Array.isArray(value));
}

export function normalizeProjectContactSettings(input: unknown): ProjectContactSettings {
  const parsed = ProjectContactSettingsSchema.safeParse(input);
  if (!parsed.success) return {};
  return parsed.data;
}

export function normalizeProjectFeatures(input: unknown): Required<ProjectFeatures> {
  const parsed = ProjectFeaturesSchema.safeParse(input);
  const features = parsed.success ? parsed.data : {};

  return {
    forms: features.forms ?? DEFAULT_PROJECT_FEATURES.forms,
    blog: features.blog ?? DEFAULT_PROJECT_FEATURES.blog,
    ai: features.ai ?? DEFAULT_PROJECT_FEATURES.ai,
  };
}

export function normalizeProjectProfileSettings(input: unknown): ProjectProfileSettings {
  const parsed = ProjectProfileSettingsSchema.safeParse(input);
  if (!parsed.success) return {};

  return {
    category: parsed.data.category,
    audience: parsed.data.audience,
    location: parsed.data.location,
    offerings: parsed.data.offerings ?? [],
    goals: parsed.data.goals ?? [],
  };
}

export function normalizeProjectSettings(input: unknown): ProjectSettings {
  const parsed = ProjectSettingsSchema.safeParse(input);
  const settings = parsed.success ? parsed.data : {};

  return {
    ...DEFAULT_PROJECT_SETTINGS,
    ...settings,
    profile: normalizeProjectProfileSettings(settings.profile),
    contact: normalizeProjectContactSettings(settings.contact),
    features: normalizeProjectFeatures(settings.features),
  };
}

export function normalizeProjectSettingsStorage(input: unknown): ProjectSettingsStorage {
  const raw = isRecord(input) ? input : {};
  const parsed = ProjectSettingsStorageSchema.safeParse(raw);
  const storage = parsed.success ? parsed.data : {};
  const settings = normalizeProjectSettings(storage);

  return {
    ...settings,
    branding: storage.branding ? normalizeBranding(storage.branding) : DEFAULT_BRANDING,
  };
}
