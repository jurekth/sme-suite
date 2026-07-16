import type { ProjectSettingsStorage } from "@sme-suite/domain/project-settings";

export type SettingsTabId =
  | "profile"
  | "general"
  | "domain"
  | "contact"
  | "members"
  | "billing"
  | "publishing";

export interface SettingsProject {
  name: string;
  subdomain?: string | null;
  settings?: ProjectSettingsStorage | null;
  isPublished: boolean;
  publishedAt?: Date | null;
}

export interface SettingsTabProps {
  projectId: string;
  project: SettingsProject;
  refetchProject: () => void;
}
