import { relations } from "drizzle-orm";
import { text, timestamp, uuid, pgTable, uniqueIndex } from "drizzle-orm/pg-core";
import type { BlogPostId, ProjectId } from "@sme-suite/domain";
import { project } from "./project";

export type BlogPostStatus = "draft" | "published";

export const blogPost = pgTable("blog_post", {
    id: uuid("id").$type<BlogPostId>().primaryKey().defaultRandom(),
    projectId: uuid("project_id").$type<ProjectId>().notNull().references(() => project.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    slug: text("slug").notNull(),
    excerpt: text("excerpt").notNull().default(""),
    content: text("content").notNull().default(""),
    status: text("status").$type<BlogPostStatus>().notNull().default("draft"),
    publishedAt: timestamp("published_at"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
}, (table) => [
    uniqueIndex("blog_posts_project_slug_unique").on(table.projectId, table.slug),
]);

export const blogPostRelations = relations(blogPost, ({ one }) => ({
    project: one(project, {
        fields: [blogPost.projectId],
        references: [project.id],
    }),
}));
