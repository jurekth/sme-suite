import type { ProjectFeatures, ProjectSettings } from "./schema";

export const DEFAULT_PROJECT_FEATURES: Required<ProjectFeatures> = {
  forms: true,
  blog: true,
};

export const DEFAULT_PROJECT_SETTINGS: ProjectSettings = {
  features: DEFAULT_PROJECT_FEATURES,
};
