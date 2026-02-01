import { z } from "zod";

// 1. Define Icon Names as simple strings (No React dependencies)
export type IconName = "dashboard" | "phone";

// 2. Define the Field Structure
// We include the 'schema' here so we can infer the Zod object later
type FieldDefinition = {
  label: string;
  type: "text" | "textarea" | "email" | "tel";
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
} satisfies Record<string, SectionDefinition>;

// 4. Define schema with explicit type structure for proper TypeScript inference
// Note: 'name' is stored as a separate column in the project table, not in settings
export const settingsFormSchema = z.object({
  name: z.string().min(1, "Project name is required"),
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
  domains: z.array(z.string()).optional(),
});

// Type for the full form (includes name for form handling)
export type SettingsFormValues = z.infer<typeof settingsFormSchema>;

// Type for database storage (excludes name since it's a separate column)
export type ProjectSettings = Omit<SettingsFormValues, 'name'>;