import { normalizeProjectFeatures } from "./normalize";
import type { ProjectFeatures } from "./schema";

export type ProjectFeatureKey = keyof ProjectFeatures;

export function isProjectFeatureEnabled(
  settings: unknown,
  feature: ProjectFeatureKey,
): boolean {
  const features =
    settings && typeof settings === "object" && "features" in settings
      ? (settings as { features?: unknown }).features
      : settings;

  return normalizeProjectFeatures(features)[feature];
}
