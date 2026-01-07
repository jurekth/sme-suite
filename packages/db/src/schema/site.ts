import { relations } from "drizzle-orm";
import { pgTable, text, serial, integer, uuid } from "drizzle-orm/pg-core";
import { user } from "./auth";

export const site = pgTable("site", {
    id: uuid("id").primaryKey(),
    name: text("text").notNull(),
    userOwnerId: text("user_owner_id").notNull().references(() => user.id, { onDelete: "cascade" }),
});

export const page = pgTable("page", {
    id: serial("id").primaryKey(),
    siteId: integer("site_id").notNull().references(() => site.id, { onDelete: "cascade" })
})

export const siteRelations = relations(site, ({ many }) => ({
    sessions: many(page),
}));