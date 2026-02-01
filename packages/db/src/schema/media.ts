import { pgTable, text, uuid, integer, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { project } from "./project";
import { type MediaId, type ProjectId } from "@sme-suite/domain";

// Media status enum
export const mediaStatusEnum = pgEnum("media_status", ["pending", "uploaded", "failed"]);

// Media type enum  
export const mediaTypeEnum = pgEnum("media_type", ["image", "video", "document", "other"]);

export const media = pgTable("media", {
    id: uuid("id").$type<MediaId>().primaryKey().defaultRandom(),
    projectId: uuid("project_id").$type<ProjectId>().notNull().references(() => project.id, { onDelete: "cascade" }),
    
    // File info
    filename: text("filename").notNull(),
    originalFilename: text("original_filename").notNull(),
    mimeType: text("mime_type").notNull(),
    size: integer("size").notNull(), // bytes
    
    // S3 info
    s3Key: text("s3_key").notNull().unique(),
    s3Bucket: text("s3_bucket").notNull(),
    
    // Categorization
    type: mediaTypeEnum("type").notNull().default("other"),
    status: mediaStatusEnum("status").notNull().default("pending"),
    
    // Optional metadata
    alt: text("alt"),
    width: integer("width"),
    height: integer("height"),
    
    // Timestamps
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const mediaRelations = relations(media, ({ one }) => ({
    project: one(project, {
        fields: [media.projectId],
        references: [project.id],
    }),
}));

// Type exports
export type Media = typeof media.$inferSelect;
export type NewMedia = typeof media.$inferInsert;
