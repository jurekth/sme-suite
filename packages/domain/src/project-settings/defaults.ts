import type { ProjectFeatures, ProjectSettings } from "./schema";

export const DEFAULT_PROJECT_FEATURES: Required<ProjectFeatures> = {
  forms: true,
  blog: true,
  ai: true,
};

export const DEFAULT_PROJECT_SETTINGS: ProjectSettings = {
  profile: {},
  features: DEFAULT_PROJECT_FEATURES,
};
