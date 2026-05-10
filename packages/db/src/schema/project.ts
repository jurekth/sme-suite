import { relations } from "drizzle-orm";
import { pgTable, text, uuid, jsonb, uniqueIndex, boolean, timestamp } from "drizzle-orm/pg-core";
import { user } from "./auth";
import { type UserId, type PageId, type ProjectId, type SiteLayoutId, type ProjectDomainId } from "@sme-suite/domain";
import type { ProjectSettings } from "./settings";
import { blogPost } from "./blog";
import { form } from "./form";

export type SiteLayoutSlot = "header" | "footer";
export type ProjectDomainKind = "www";
export type ProjectDomainStatus = "pending_dns" | "active" | "error" | "disabled";

export const project = pgTable("project", {
    id: uuid("id").$type<ProjectId>().primaryKey().defaultRandom(),
    name: text("name").notNull(),
    userOwnerId: text("user_owner_id").$type<UserId>().notNull().references(() => user.id, { onDelete: "cascade" }),
    settings: jsonb("settings").$type<ProjectSettings>().default({}),
    // Subdomain for <slug>.<PUBLIC_DOMAIN>
    subdomain: text("subdomain").unique(),
    // Publishing status
    isPublished: boolean("is_published").notNull().default(false),
    publishedAt: timestamp("published_at"),
});

export const page = pgTable("page", {
    id: uuid("id").$type<PageId>().primaryKey().defaultRandom(),
    projectId: uuid("project_id").$type<ProjectId>().notNull().references(() => project.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    slug: text("slug").notNull(),
    content: jsonb("content"),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
},
    (table) => [
        uniqueIndex("pages_project_slug_unique")
            .on(table.projectId, table.slug),
    ])

export const siteLayout = pgTable("site_layout", {
    id: uuid("id").$type<SiteLayoutId>().primaryKey().defaultRandom(),
    projectId: uuid("project_id").$type<ProjectId>().notNull().references(() => project.id, { onDelete: "cascade" }),
    slot: text("slot").$type<SiteLayoutSlot>().notNull(),
    content: jsonb("content").notNull().default({
        rootOrder: [],
        nodes: {},
    }),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
},
    (table) => [
        uniqueIndex("site_layout_project_slot_unique")
            .on(table.projectId, table.slot),
    ])

export const projectDomain = pgTable("project_domain", {
    id: uuid("id").$type<ProjectDomainId>().primaryKey().defaultRandom(),
    projectId: uuid("project_id").$type<ProjectId>().notNull().references(() => project.id, { onDelete: "cascade" }),
    hostname: text("hostname").notNull(),
    kind: text("kind").$type<ProjectDomainKind>().notNull(),
    status: text("status").$type<ProjectDomainStatus>().notNull().default("pending_dns"),
    verificationToken: text("verification_token").notNull(),
    verifiedAt: timestamp("verified_at"),
    lastCheckedAt: timestamp("last_checked_at"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
},
    (table) => [
        uniqueIndex("project_domain_hostname_unique")
            .on(table.hostname),
        uniqueIndex("project_domain_project_id_unique")
            .on(table.projectId),
    ])

export const projectRelations = relations(project, ({ many }) => ({
    pages: many(page),
    blogPosts: many(blogPost),
    forms: many(form),
    siteLayouts: many(siteLayout),
}));

export const pageRelations = relations(page, ({ one }) => ({
    project: one(project, {
        fields: [page.projectId],
        references: [project.id],
    }),
}));

export const siteLayoutRelations = relations(siteLayout, ({ one }) => ({
    project: one(project, {
        fields: [siteLayout.projectId],
        references: [project.id],
    }),
}));

export const projectDomainRelations = relations(projectDomain, ({ one }) => ({
    project: one(project, {
        fields: [projectDomain.projectId],
        references: [project.id],
    }),
}));
