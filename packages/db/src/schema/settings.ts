import { z } from "zod";
import {
  ProjectContactSettingsSchema,
  ProjectNameSchema,
  ProjectSettingsStorageSchema,
  ProjectSubdomainSchema,
  type ProjectSettingsStorage,
} from "@sme-suite/domain/project-settings";

// 1. Define Icon Names as simple strings (No React dependencies)
export type IconName = "dashboard" | "phone" | "globe" | "rocket" | "creditCard" | "languages";

// 2. Define the Field Structure
// We include the 'schema' here so we can infer the Zod object later
type FieldDefinition = {
  label: string;
  type: "text" | "textarea" | "email" | "tel" | "subdomain";
  placeholder?: string;
  description?: string;
  schema: z.ZodTypeAny; 
};

type SectionDefinition = {
  title: string;
  icon: IconName; // String only
  description: string;
  fields: Record<string, FieldDefinition>;
};

// Subdomain validation: lowercase letters, numbers, hyphens, 3-63 chars
const subdomainSchema = ProjectSubdomainSchema;

// 3. The Single Source of Truth for UI config
export const SETTINGS_CONFIG = {
  general: {
    title: "General",
    icon: "dashboard",
    description: "Basic details about your project.",
    fields: {
      name: {
        label: "Project Name",
        type: "text",
        placeholder: "My Awesome Business",
        description: "The public name of your project.",
        schema: z.string().min(1, "Project name is required"),
      },
      description: {
        label: "Description",
        type: "textarea",
        placeholder: "Briefly describe your business...",
        schema: z.string().optional(),
      },
    },
  },
  domain: {
    title: "Domain",
    icon: "globe",
    description: "Configure your site's web address.",
    fields: {
      subdomain: {
        label: "Subdomain",
        type: "subdomain",
        placeholder: "mysite",
        description: "Your site will be available at <subdomain>.<your-domain>",
        schema: subdomainSchema,
      },
    },
  },
  contact: {
    title: "Contact",
    icon: "phone",
    description: "How customers can reach you.",
    fields: {
      email: {
        label: "Email Address",
        type: "email",
        placeholder: "contact@example.com",
        schema: z.string().email("Invalid email").optional().or(z.literal("")),
      },
      phone: {
        label: "Phone Number",
        type: "tel",
        placeholder: "+1 (555) 000-0000",
        schema: z.string().optional(),
      },
      address: {
        label: "Address",
        type: "textarea",
        placeholder: "123 Main St...",
        schema: z.string().optional(),
      },
    },
  },
  languages: {
    title: "Languages",
    icon: "languages",
    description: "Configure which content languages are available in the editor and on published pages.",
    fields: {},
  },
  features: {
    title: "Features",
    icon: "rocket",
    description: "Turn features on or off for your project.",
    fields: {
      forms: {
        label: "Forms",
        type: "text",
        description: "Enable the Forms feature to collect leads and inquiries.",
        schema: z.boolean().optional(),
      },
      blog: {
        label: "Blog",
        type: "text",
        description: "Enable the Blog feature to publish articles.",
        schema: z.boolean().optional(),
      },
    },
  },
  publishing: {
    title: "Publishing",
    icon: "rocket",
    description: "Control your site's visibility.",
    fields: {},
  },
  billing: {
    title: "Billing",
    icon: "creditCard",
    description: "Manage your subscription and billing details.",
    fields: {},
  },
} satisfies Record<string, SectionDefinition>;

// 4. Define schema with explicit type structure for proper TypeScript inference
// Note: 'name' is stored as a separate column in the project table, not in settings
// Note: 'subdomain' is stored as a separate column in the project table
export const settingsFormSchema = z.object({
  name: ProjectNameSchema,
  subdomain: ProjectSubdomainSchema,
  ...ProjectSettingsStorageSchema.shape,
});

// Type for the full form (includes name and subdomain for form handling)
export type SettingsFormValues = z.infer<typeof settingsFormSchema>;

// Type for database storage (excludes name and subdomain since they're separate columns)
export type ProjectSettings = ProjectSettingsStorage;
export { ProjectContactSettingsSchema, ProjectSettingsStorageSchema, ProjectSubdomainSchema };
