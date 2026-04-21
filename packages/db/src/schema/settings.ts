import { z } from "zod";

// 1. Define Icon Names as simple strings (No React dependencies)
export type IconName = "dashboard" | "phone" | "globe" | "rocket" | "creditCard" | "languages";

// Branding schema (shared with editor-content types)
export const brandingSchema = z.object({
  colors: z.object({
    primary: z.string(),
    secondary: z.string(),
    accent: z.string(),
    background: z.string(),
    foreground: z.string(),
  }),
  typography: z.object({
    headingFont: z.string(),
    bodyFont: z.string(),
    baseSize: z.number(),
    typeScale: z.enum(["compact", "balanced", "classic", "distinct", "bold"]),
  }),
  borderRadius: z.string(),
  buttonStyle: z.enum(["gradient", "flat", "skeuomorphic", "outline", "pill"]),
  spacing: z.object({
    containerPadding: z.string(),
    sectionGap: z.string(),
  }),
});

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
const subdomainSchema = z.string()
  .min(3, "Subdomain must be at least 3 characters")
  .max(63, "Subdomain must be at most 63 characters")
  .regex(/^[a-z0-9]([a-z0-9-]*[a-z0-9])?$/, "Subdomain can only contain lowercase letters, numbers, and hyphens (cannot start or end with hyphen)")
  .optional()
  .or(z.literal(""));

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
  name: z.string().min(1, "Project name is required"),
  subdomain: z.string()
    .min(3, "Subdomain must be at least 3 characters")
    .max(63, "Subdomain must be at most 63 characters")
    .regex(/^[a-z0-9]([a-z0-9-]*[a-z0-9])?$/, "Subdomain can only contain lowercase letters, numbers, and hyphens")
    .optional()
    .or(z.literal("")),
  description: z.string().optional(),
  contact: z.object({
    email: z.string().email("Invalid email").optional().or(z.literal("")),
    phone: z.string().optional(),
    address: z.string().optional(),
  }).optional(),
  seo: z.object({
    title: z.string().optional(),
    description: z.string().optional(),
  }).optional(),
  i18n: z.object({
    defaultLocale: z.string().min(2),
    locales: z.array(z.string().min(2)).min(1),
  }).optional(),
  domains: z.array(z.string()).optional(),
  branding: brandingSchema.optional(),
});

// Type for the full form (includes name and subdomain for form handling)
export type SettingsFormValues = z.infer<typeof settingsFormSchema>;

// Type for database storage (excludes name and subdomain since they're separate columns)
export type ProjectSettings = Omit<SettingsFormValues, 'name' | 'subdomain'>;
