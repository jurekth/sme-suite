import type { SettingsTabId } from "./types";

interface SettingsTabConfig {
  id: SettingsTabId;
  title: string;
  description: string;
}

export const SETTINGS_TAB_CONFIG = {
  general: {
    id: "general",
    title: "General",
    description: "Basic details about your project.",
  },
  domain: {
    id: "domain",
    title: "Domain",
    description: "Configure your site's web address.",
  },
  contact: {
    id: "contact",
    title: "Contact",
    description: "How customers can reach you.",
  },
  features: {
    id: "features",
    title: "Features",
    description: "Turn features on or off for your project.",
  },
  billing: {
    id: "billing",
    title: "Billing",
    description: "Manage your subscription and billing details.",
  },
  publishing: {
    id: "publishing",
    title: "Publishing",
    description: "Control your site's visibility.",
  },
} satisfies Record<SettingsTabId, SettingsTabConfig>;
