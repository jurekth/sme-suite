import { relations } from "drizzle-orm";
import {
  pgTable,
  text,
  uuid,
  jsonb,
  integer,
  boolean,
  timestamp,
  index,
} from "drizzle-orm/pg-core";
import { project } from "./project";
import {
  type ProjectId,
  type FormId,
  type FormFieldId,
  type SubmissionId,
} from "@sme-suite/domain";
import type {
  FormSettings,
  FieldConfig,
  FieldConditions,
  FormFieldType,
  SubmissionStatus,
  ProcessingLogEntry,
} from "./form-types";

// =============================================================================
// FORM TABLE
// Stores form definitions with configuration
// =============================================================================

export const form = pgTable("form", {
  id: uuid("id").$type<FormId>().primaryKey().defaultRandom(),
  projectId: uuid("project_id")
    .$type<ProjectId>()
    .notNull()
    .references(() => project.id, { onDelete: "cascade" }),

  // Form metadata
  name: text("name").notNull(), // Internal name for management
  description: text("description"), // Optional internal description

  // Submit button configuration
  submitLabel: text("submit_label").default("Submit"),

  // Success/Error handling
  successMessage: text("success_message").default(
    "Thank you! Your form has been submitted."
  ),
  successRedirectUrl: text("success_redirect_url"), // Optional redirect after success

  // Form settings (email notifications, spam protection, etc.)
  settings: jsonb("settings").$type<FormSettings>(),

  // Audit fields
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// =============================================================================
// FORM FIELD TABLE
// Stores individual field definitions with ordering
// =============================================================================

export const formField = pgTable(
  "form_field",
  {
    id: uuid("id").$type<FormFieldId>().primaryKey().defaultRandom(),
    formId: uuid("form_id")
      .$type<FormId>()
      .notNull()
      .references(() => form.id, { onDelete: "cascade" }),

    // Field type (extensible)
    fieldType: text("field_type").$type<FormFieldType>().notNull(),

    // Display properties
    label: text("label").notNull(),
    name: text("name").notNull(), // Auto-generated slug from label
    placeholder: text("placeholder"),
    helpText: text("help_text"),

    // Ordering within the form
    order: integer("order").notNull().default(0),

    // Validation & configuration (field-type specific)
    config: jsonb("config").$type<FieldConfig>(),

    // Required flag (common enough to be a column)
    required: boolean("required").default(false),

    // Conditional logic (for future)
    conditions: jsonb("conditions").$type<FieldConditions>(),

    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [index("form_field_form_id_order_idx").on(table.formId, table.order)]
);

// =============================================================================
// FORM SUBMISSION TABLE
// Stores submitted form data
// =============================================================================

export const formSubmission = pgTable(
  "form_submission",
  {
    id: uuid("id").$type<SubmissionId>().primaryKey().defaultRandom(),
    formId: uuid("form_id")
      .$type<FormId>()
      .notNull()
      .references(() => form.id, { onDelete: "cascade" }),

    // Submission data (flexible JSON storage)
    // Keys are field names (slugs), values are the submitted values
    data: jsonb("data").$type<Record<string, unknown>>().notNull(),

    // Metadata
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    pageUrl: text("page_url"), // Where the form was submitted from

    // Status tracking
    status: text("status").$type<SubmissionStatus>().default("received"),

    // Processing metadata (which handlers ran, errors, etc.)
    processingLog: jsonb("processing_log").$type<ProcessingLogEntry[]>(),

    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    index("form_submission_form_id_idx").on(table.formId),
    index("form_submission_created_at_idx").on(table.createdAt),
    index("form_submission_status_idx").on(table.status),
  ]
);

// =============================================================================
// RELATIONS
// =============================================================================

export const formRelations = relations(form, ({ one, many }) => ({
  project: one(project, {
    fields: [form.projectId],
    references: [project.id],
  }),
  fields: many(formField),
  submissions: many(formSubmission),
}));

export const formFieldRelations = relations(formField, ({ one }) => ({
  form: one(form, {
    fields: [formField.formId],
    references: [form.id],
  }),
}));

export const formSubmissionRelations = relations(formSubmission, ({ one }) => ({
  form: one(form, {
    fields: [formSubmission.formId],
    references: [form.id],
  }),
}));
