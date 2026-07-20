import { relations, sql } from "drizzle-orm";
import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import type {
  ActivityId,
  ContactId,
  ContactPointId,
  OriginId,
  PipelineId,
  PipelineStageId,
  ProjectId,
  UserId,
} from "@sme-suite/domain";
import type {
  ContactLifecycle,
  ContactPointKind,
  CrmActivityKind,
  CrmActivityPayload,
  PipelineStageCategory,
} from "@sme-suite/domain/crm";
import { user } from "./auth";
import { project } from "./project";

export const crmPipeline = pgTable("crm_pipeline", {
  id: uuid("id").$type<PipelineId>().primaryKey().defaultRandom(),
  projectId: uuid("project_id").$type<ProjectId>().notNull().references(() => project.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  isDefault: boolean("is_default").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
}, (table) => [
  index("crm_pipeline_project_id_idx").on(table.projectId),
  uniqueIndex("crm_pipeline_one_default_per_project")
    .on(table.projectId)
    .where(sql`${table.isDefault} = true`),
]);

export const crmPipelineStage = pgTable("crm_pipeline_stage", {
  id: uuid("id").$type<PipelineStageId>().primaryKey().defaultRandom(),
  pipelineId: uuid("pipeline_id").$type<PipelineId>().notNull().references(() => crmPipeline.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  category: text("category").$type<PipelineStageCategory>().notNull(),
  position: integer("position").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
}, (table) => [
  uniqueIndex("crm_pipeline_stage_position_unique").on(table.pipelineId, table.position),
  index("crm_pipeline_stage_pipeline_id_idx").on(table.pipelineId),
]);

export const crmContact = pgTable("crm_contact", {
  id: uuid("id").$type<ContactId>().primaryKey().defaultRandom(),
  projectId: uuid("project_id").$type<ProjectId>().notNull().references(() => project.id, { onDelete: "cascade" }),
  displayName: text("display_name").notNull(),
  companyName: text("company_name"),
  lifecycle: text("lifecycle").$type<ContactLifecycle>().notNull().default("lead"),
  stageId: uuid("stage_id").$type<PipelineStageId>().notNull().references(() => crmPipelineStage.id),
  assignedToUserId: text("assigned_to_user_id").$type<UserId>().references(() => user.id, { onDelete: "set null" }),
  nextFollowUpAt: timestamp("next_follow_up_at"),
  lastInboundAt: timestamp("last_inbound_at"),
  lastActivityAt: timestamp("last_activity_at").notNull().defaultNow(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
  archivedAt: timestamp("archived_at"),
}, (table) => [
  index("crm_contact_project_id_idx").on(table.projectId),
  index("crm_contact_project_stage_idx").on(table.projectId, table.stageId),
  index("crm_contact_project_lifecycle_idx").on(table.projectId, table.lifecycle),
  index("crm_contact_project_last_activity_idx").on(table.projectId, table.lastActivityAt),
]);

export const crmContactPoint = pgTable("crm_contact_point", {
  id: uuid("id").$type<ContactPointId>().primaryKey().defaultRandom(),
  projectId: uuid("project_id").$type<ProjectId>().notNull().references(() => project.id, { onDelete: "cascade" }),
  contactId: uuid("contact_id").$type<ContactId>().notNull().references(() => crmContact.id, { onDelete: "cascade" }),
  kind: text("kind").$type<ContactPointKind>().notNull(),
  value: text("value").notNull(),
  normalizedValue: text("normalized_value").notNull(),
  isPrimary: boolean("is_primary").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
}, (table) => [
  uniqueIndex("crm_contact_point_project_kind_value_unique")
    .on(table.projectId, table.kind, table.normalizedValue),
  index("crm_contact_point_contact_id_idx").on(table.contactId),
]);

export const crmActivity = pgTable("crm_activity", {
  id: uuid("id").$type<ActivityId>().primaryKey().defaultRandom(),
  projectId: uuid("project_id").$type<ProjectId>().notNull().references(() => project.id, { onDelete: "cascade" }),
  contactId: uuid("contact_id").$type<ContactId>().notNull().references(() => crmContact.id, { onDelete: "cascade" }),
  actorUserId: text("actor_user_id").$type<UserId>().references(() => user.id, { onDelete: "set null" }),
  kind: text("kind").$type<CrmActivityKind>().notNull(),
  payload: jsonb("payload").$type<CrmActivityPayload>().notNull(),
  occurredAt: timestamp("occurred_at").notNull().defaultNow(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (table) => [
  index("crm_activity_contact_occurred_idx").on(table.contactId, table.occurredAt),
  index("crm_activity_project_id_idx").on(table.projectId),
]);

export const crmOrigin = pgTable("crm_origin", {
  id: uuid("id").$type<OriginId>().primaryKey().defaultRandom(),
  projectId: uuid("project_id").$type<ProjectId>().notNull().references(() => project.id, { onDelete: "cascade" }),
  contactId: uuid("contact_id").$type<ContactId>().notNull().references(() => crmContact.id, { onDelete: "cascade" }),
  provider: text("provider").notNull(),
  kind: text("kind").notNull(),
  externalId: text("external_id"),
  metadata: jsonb("metadata").$type<Record<string, unknown>>().notNull().default({}),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (table) => [
  uniqueIndex("crm_origin_external_id_unique")
    .on(table.projectId, table.provider, table.kind, table.externalId),
  index("crm_origin_contact_id_idx").on(table.contactId),
]);

export const crmPipelineRelations = relations(crmPipeline, ({ one, many }) => ({
  project: one(project, { fields: [crmPipeline.projectId], references: [project.id] }),
  stages: many(crmPipelineStage),
}));

export const crmPipelineStageRelations = relations(crmPipelineStage, ({ one, many }) => ({
  pipeline: one(crmPipeline, { fields: [crmPipelineStage.pipelineId], references: [crmPipeline.id] }),
  contacts: many(crmContact),
}));

export const crmContactRelations = relations(crmContact, ({ one, many }) => ({
  project: one(project, { fields: [crmContact.projectId], references: [project.id] }),
  stage: one(crmPipelineStage, { fields: [crmContact.stageId], references: [crmPipelineStage.id] }),
  assignee: one(user, { fields: [crmContact.assignedToUserId], references: [user.id] }),
  contactPoints: many(crmContactPoint),
  activities: many(crmActivity),
  origins: many(crmOrigin),
}));

export const crmContactPointRelations = relations(crmContactPoint, ({ one }) => ({
  contact: one(crmContact, { fields: [crmContactPoint.contactId], references: [crmContact.id] }),
}));

export const crmActivityRelations = relations(crmActivity, ({ one }) => ({
  contact: one(crmContact, { fields: [crmActivity.contactId], references: [crmContact.id] }),
  actor: one(user, { fields: [crmActivity.actorUserId], references: [user.id] }),
}));

export const crmOriginRelations = relations(crmOrigin, ({ one }) => ({
  contact: one(crmContact, { fields: [crmOrigin.contactId], references: [crmContact.id] }),
}));
