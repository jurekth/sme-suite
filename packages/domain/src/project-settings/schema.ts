import { z } from "zod";
import { BrandingSchema } from "../branding/schema";

export const ProjectContactSettingsSchema = z.object({
  email: z.string().email("Invalid email").optional().or(z.literal("")),
  phone: z.string().optional(),
  address: z.string().optional(),
});

export const ProjectSeoSettingsSchema = z.object({
  title: z.string().optional(),
  description: z.string().optional(),
});

export const ProjectI18nSettingsSchema = z.object({
  defaultLocale: z.string().min(2),
  locales: z.array(z.string().min(2)).min(1),
});

export const ProjectFeaturesSchema = z.object({
  forms: z.boolean().optional(),
  blog: z.boolean().optional(),
  ai: z.boolean().optional(),
});

export const ProjectProfileSettingsSchema = z.object({
  category: z.string().optional(),
  audience: z.string().optional(),
  location: z.string().optional(),
  offerings: z.array(z.string()).optional(),
  goals: z.array(z.string()).optional(),
});

export const ProjectSettingsSchema = z.object({
  description: z.string().optional(),
  profile: ProjectProfileSettingsSchema.optional(),
  contact: ProjectContactSettingsSchema.optional(),
  seo: ProjectSeoSettingsSchema.optional(),
  i18n: ProjectI18nSettingsSchema.optional(),
  domains: z.array(z.string()).optional(),
  features: ProjectFeaturesSchema.optional(),
});

// Branding is co-located in the current project.settings JSON column, but it is
// not part of the Project Settings domain concept.
export const ProjectSettingsStorageSchema = ProjectSettingsSchema.extend({
  branding: BrandingSchema.optional(),
});

export const ProjectNameSchema = z.string().min(1, "Project name is required");

export const ProjectSubdomainSchema = z
  .string()
  .min(3, "Subdomain must be at least 3 characters")
  .max(63, "Subdomain must be at most 63 characters")
  .regex(
    /^[a-z0-9]([a-z0-9-]*[a-z0-9])?$/,
    "Subdomain can only contain lowercase letters, numbers, and hyphens",
  )
  .optional()
  .or(z.literal(""));

export const GeneralProjectSettingsFormSchema = z.object({
  name: ProjectNameSchema,
  description: z.string().optional(),
  profile: z.object({
    category: z.string().optional(),
    audience: z.string().optional(),
    location: z.string().optional(),
    offerings: z.string().optional(),
    goals: z.string().optional(),
  }).optional(),
});

export const DomainProjectSettingsFormSchema = z.object({
  subdomain: ProjectSubdomainSchema,
});

export const ContactProjectSettingsFormSchema = ProjectContactSettingsSchema;

export type ProjectContactSettings = z.infer<typeof ProjectContactSettingsSchema>;
export type ProjectSeoSettings = z.infer<typeof ProjectSeoSettingsSchema>;
export type ProjectI18nSettings = z.infer<typeof ProjectI18nSettingsSchema>;
export type ProjectFeatures = z.infer<typeof ProjectFeaturesSchema>;
export type ProjectProfileSettings = z.infer<typeof ProjectProfileSettingsSchema>;
export type ProjectSettings = z.infer<typeof ProjectSettingsSchema>;
export type ProjectSettingsStorage = z.infer<typeof ProjectSettingsStorageSchema>;
export type GeneralProjectSettingsFormValues = z.infer<typeof GeneralProjectSettingsFormSchema>;
export type DomainProjectSettingsFormValues = z.infer<typeof DomainProjectSettingsFormSchema>;
export type ContactProjectSettingsFormValues = z.infer<typeof ContactProjectSettingsFormSchema>;
