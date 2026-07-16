import { relations } from "drizzle-orm";
import { index, jsonb, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import type { FormId, ProjectId, SubmissionId } from "@sme-suite/domain";
import { project } from "./project";

export type FormStatus = "active" | "archived";
export type FormSubmissionStatus = "new" | "read" | "archived" | "spam";
export type FormFieldType = "text" | "email" | "phone" | "textarea" | "select" | "checkbox";

export interface FormFieldOption {
    id: string;
    label: string;
    value: string;
}

export interface FormField {
    id: string;
    type: FormFieldType;
    label: string;
    placeholder?: string;
    helpText?: string;
    required: boolean;
    options?: FormFieldOption[];
}

export interface FormSchema {
    version: 1;
    fields: FormField[];
}

export interface FormSettings {
    successMessage?: string;
    submitLabel?: string;
    notificationEmail?: string;
}

export const form = pgTable("form", {
    id: uuid("id").$type<FormId>().primaryKey().defaultRandom(),
    projectId: uuid("project_id").$type<ProjectId>().notNull().references(() => project.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    schema: jsonb("schema").$type<FormSchema>().notNull(),
    settings: jsonb("settings").$type<FormSettings>().notNull().default({}),
    status: text("status").$type<FormStatus>().notNull().default("active"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
}, (table) => [
    index("form_project_id_idx").on(table.projectId),
    index("form_status_idx").on(table.status),
]);

export const formSubmission = pgTable("form_submission", {
    id: uuid("id").$type<SubmissionId>().primaryKey().defaultRandom(),
    formId: uuid("form_id").$type<FormId>().notNull().references(() => form.id, { onDelete: "cascade" }),
    values: jsonb("values").$type<Record<string, unknown>>().notNull(),
    status: text("status").$type<FormSubmissionStatus>().notNull().default("new"),
    pageUrl: text("page_url"),
    submittedAt: timestamp("submitted_at").notNull().defaultNow(),
}, (table) => [
    index("form_submission_form_id_idx").on(table.formId),
    index("form_submission_status_idx").on(table.status),
    index("form_submission_submitted_at_idx").on(table.submittedAt),
]);

export const formRelations = relations(form, ({ one, many }) => ({
    project: one(project, {
        fields: [form.projectId],
        references: [project.id],
    }),
    submissions: many(formSubmission),
}));

export const formSubmissionRelations = relations(formSubmission, ({ one }) => ({
    form: one(form, {
        fields: [formSubmission.formId],
        references: [form.id],
    }),
}));
