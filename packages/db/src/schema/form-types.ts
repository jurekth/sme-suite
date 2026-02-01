import { z } from "zod";

// =============================================================================
// FIELD TYPES REGISTRY (Extensible)
// =============================================================================

/**
 * Supported form field types.
 * Add new field types here to extend the form builder.
 */
export const FORM_FIELD_TYPES = [
  // Basic (v1)
  "text",
  "email",
  "phone",
  "textarea",
  "select",
  "checkbox",
  "radio",

  // Extended (future)
  // "number",
  // "date",
  // "time",
  // "file",
  // "rating",
  // "slider",

  // Advanced (future)
  // "multi-select",
  // "address",
  // "signature",
  // "payment",
] as const;

export type FormFieldType = (typeof FORM_FIELD_TYPES)[number];

export const formFieldTypeSchema = z.enum(FORM_FIELD_TYPES);

// =============================================================================
// FIELD WIDTH OPTIONS
// =============================================================================

export const fieldWidthSchema = z.enum(["full", "half", "third"]);
export type FieldWidth = z.infer<typeof fieldWidthSchema>;

// =============================================================================
// FIELD CONFIG SCHEMAS (Per Field Type)
// =============================================================================

/**
 * Base config shared by all fields.
 */
const baseFieldConfigSchema = z.object({
  width: fieldWidthSchema.default("full"),
});

/**
 * Text field configuration.
 */
export const textFieldConfigSchema = baseFieldConfigSchema.extend({
  minLength: z.number().optional(),
  maxLength: z.number().optional(),
  pattern: z.string().optional(), // Regex for custom validation
});
export type TextFieldConfig = z.infer<typeof textFieldConfigSchema>;

/**
 * Email field configuration.
 */
export const emailFieldConfigSchema = baseFieldConfigSchema.extend({
  // Email-specific options (can be extended)
});
export type EmailFieldConfig = z.infer<typeof emailFieldConfigSchema>;

/**
 * Phone field configuration.
 */
export const phoneFieldConfigSchema = baseFieldConfigSchema.extend({
  format: z.enum(["us", "international", "any"]).default("any"),
});
export type PhoneFieldConfig = z.infer<typeof phoneFieldConfigSchema>;

/**
 * Textarea field configuration.
 */
export const textareaFieldConfigSchema = baseFieldConfigSchema.extend({
  rows: z.number().default(4),
  minLength: z.number().optional(),
  maxLength: z.number().optional(),
});
export type TextareaFieldConfig = z.infer<typeof textareaFieldConfigSchema>;

/**
 * Option schema for select, checkbox group, and radio fields.
 */
export const fieldOptionSchema = z.object({
  label: z.string(),
  value: z.string(),
});
export type FieldOption = z.infer<typeof fieldOptionSchema>;

/**
 * Select field configuration.
 */
export const selectFieldConfigSchema = baseFieldConfigSchema.extend({
  options: z.array(fieldOptionSchema).default([]),
  allowOther: z.boolean().default(false),
});
export type SelectFieldConfig = z.infer<typeof selectFieldConfigSchema>;

/**
 * Checkbox field configuration.
 * - "single": Single checkbox (boolean value)
 * - "group": Multiple checkboxes (array of values)
 */
export const checkboxFieldConfigSchema = baseFieldConfigSchema.extend({
  variant: z.enum(["single", "group"]).default("single"),
  options: z.array(fieldOptionSchema).optional(), // Only for group variant
});
export type CheckboxFieldConfig = z.infer<typeof checkboxFieldConfigSchema>;

/**
 * Radio field configuration.
 */
export const radioFieldConfigSchema = baseFieldConfigSchema.extend({
  options: z.array(fieldOptionSchema).default([]),
  layout: z.enum(["vertical", "horizontal"]).default("vertical"),
});
export type RadioFieldConfig = z.infer<typeof radioFieldConfigSchema>;

/**
 * Union of all field config schemas.
 * Used for runtime validation based on field type.
 */
export const fieldConfigSchema = z.union([
  textFieldConfigSchema,
  emailFieldConfigSchema,
  phoneFieldConfigSchema,
  textareaFieldConfigSchema,
  selectFieldConfigSchema,
  checkboxFieldConfigSchema,
  radioFieldConfigSchema,
]);
export type FieldConfig = z.infer<typeof fieldConfigSchema>;

/**
 * Map of field types to their config schemas.
 * Useful for type-specific validation.
 */
export const FIELD_CONFIG_SCHEMAS: Record<
  FormFieldType,
  z.ZodType<FieldConfig>
> = {
  text: textFieldConfigSchema,
  email: emailFieldConfigSchema,
  phone: phoneFieldConfigSchema,
  textarea: textareaFieldConfigSchema,
  select: selectFieldConfigSchema,
  checkbox: checkboxFieldConfigSchema,
  radio: radioFieldConfigSchema,
};

// =============================================================================
// SUBMISSION STATUS
// =============================================================================

export const SUBMISSION_STATUSES = [
  "received", // Just received, not processed
  "processing", // Currently being processed by handlers
  "completed", // All handlers completed successfully
  "failed", // One or more handlers failed
  "spam", // Marked as spam
] as const;

export type SubmissionStatus = (typeof SUBMISSION_STATUSES)[number];
export const submissionStatusSchema = z.enum(SUBMISSION_STATUSES);

// =============================================================================
// PROCESSING LOG (for tracking handler execution)
// =============================================================================

export const processingLogEntrySchema = z.object({
  handler: z.string(),
  status: z.enum(["success", "failed", "skipped"]),
  message: z.string().optional(),
  timestamp: z.string(), // ISO date string
  durationMs: z.number().optional(),
});
export type ProcessingLogEntry = z.infer<typeof processingLogEntrySchema>;

// =============================================================================
// FORM SETTINGS SCHEMA
// =============================================================================

/**
 * Email notification configuration.
 */
export const emailNotificationSettingsSchema = z.object({
  enabled: z.boolean().default(true),
  recipients: z.array(z.string().email()).default([]),
  replyTo: z.enum(["submitter", "fixed"]).default("submitter"),
  replyToEmail: z.string().email().optional(), // When replyTo is "fixed"
  subject: z.string().optional(),
});
export type EmailNotificationSettings = z.infer<
  typeof emailNotificationSettingsSchema
>;

/**
 * Spam protection configuration.
 */
export const spamProtectionSettingsSchema = z.object({
  honeypot: z.boolean().default(true),
  rateLimit: z.number().default(5), // Max submissions per IP per hour
});
export type SpamProtectionSettings = z.infer<
  typeof spamProtectionSettingsSchema
>;

/**
 * Storage/retention configuration.
 */
export const storageSettingsSchema = z.object({
  retentionDays: z.number().optional(), // null = forever
  gdprDelete: z.boolean().default(false),
});
export type StorageSettings = z.infer<typeof storageSettingsSchema>;

/**
 * Integration configuration (for future webhook/CRM support).
 */
export const integrationSettingsSchema = z.object({
  type: z.enum(["webhook", "zapier", "hubspot", "mailchimp"]),
  enabled: z.boolean(),
  config: z.record(z.string(), z.unknown()),
});
export type IntegrationSettings = z.infer<typeof integrationSettingsSchema>;

/**
 * Complete form settings schema.
 */
export const formSettingsSchema = z.object({
  emailNotification: emailNotificationSettingsSchema.optional(),
  spamProtection: spamProtectionSettingsSchema.optional(),
  storage: storageSettingsSchema.optional(),
  integrations: z.array(integrationSettingsSchema).default([]),
});
export type FormSettings = z.infer<typeof formSettingsSchema>;

// =============================================================================
// FIELD CONDITIONS (for future conditional logic)
// =============================================================================

/**
 * Single condition rule for showing/hiding a field.
 */
export const fieldConditionRuleSchema = z.object({
  fieldId: z.string(), // The field to watch
  operator: z.enum([
    "equals",
    "not_equals",
    "contains",
    "not_contains",
    "is_empty",
    "is_not_empty",
  ]),
  value: z.unknown().optional(),
});
export type FieldConditionRule = z.infer<typeof fieldConditionRuleSchema>;

/**
 * Conditional logic for a field.
 */
export const fieldConditionsSchema = z.object({
  action: z.enum(["show", "hide"]).default("show"),
  logic: z.enum(["all", "any"]).default("all"), // AND vs OR
  rules: z.array(fieldConditionRuleSchema).default([]),
});
export type FieldConditions = z.infer<typeof fieldConditionsSchema>;

// =============================================================================
// HELPER: Generate slug from label
// =============================================================================

/**
 * Converts a label to a slug for form field names.
 * e.g., "Full Name" -> "full_name"
 */
export function labelToSlug(label: string): string {
  return label
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "_") // Replace non-alphanumeric with underscore
    .replace(/^_+|_+$/g, "") // Remove leading/trailing underscores
    .substring(0, 50); // Limit length
}
