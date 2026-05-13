import { relations } from "drizzle-orm";
import { index, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import type {
    AssistantMessageId,
    AssistantThreadId,
    ProjectId,
    UserId,
} from "@sme-suite/domain";

import { user } from "./auth";
import { project } from "./project";

export type AssistantMessageRole = "user" | "assistant";
export type AssistantFinishReason =
    | "stop"
    | "length"
    | "content_filter"
    | "tool_calls"
    | "error"
    | "aborted"
    | "unknown";

export const assistantThread = pgTable("assistant_thread", {
    id: uuid("id").$type<AssistantThreadId>().primaryKey().defaultRandom(),
    projectId: uuid("project_id").$type<ProjectId>().notNull().references(() => project.id, { onDelete: "cascade" }),
    userId: text("user_id").$type<UserId>().notNull().references(() => user.id, { onDelete: "cascade" }),
    title: text("title").notNull().default("New chat"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
}, (table) => [
    index("assistant_thread_project_user_idx").on(table.projectId, table.userId),
    index("assistant_thread_updated_at_idx").on(table.updatedAt),
]);

export const assistantMessage = pgTable("assistant_message", {
    id: uuid("id").$type<AssistantMessageId>().primaryKey().defaultRandom(),
    threadId: uuid("thread_id").$type<AssistantThreadId>().notNull().references(() => assistantThread.id, { onDelete: "cascade" }),
    role: text("role").$type<AssistantMessageRole>().notNull(),
    content: text("content").notNull(),
    finishReason: text("finish_reason").$type<AssistantFinishReason>(),
    errorCode: text("error_code"),
    errorMessage: text("error_message"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
}, (table) => [
    index("assistant_message_thread_created_at_idx").on(table.threadId, table.createdAt),
]);

export const assistantThreadRelations = relations(assistantThread, ({ one, many }) => ({
    project: one(project, {
        fields: [assistantThread.projectId],
        references: [project.id],
    }),
    user: one(user, {
        fields: [assistantThread.userId],
        references: [user.id],
    }),
    messages: many(assistantMessage),
}));

export const assistantMessageRelations = relations(assistantMessage, ({ one }) => ({
    thread: one(assistantThread, {
        fields: [assistantMessage.threadId],
        references: [assistantThread.id],
    }),
}));
