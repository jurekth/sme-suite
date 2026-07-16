import { relations } from "drizzle-orm";
import { pgTable, text, integer, boolean, timestamp, index } from "drizzle-orm/pg-core";
import { user } from "./auth";

export const subscription = pgTable(
    "subscription",
    {
        id: text("id").primaryKey(),
        plan: text("plan").notNull(),
        // Polymorphic owner of the subscription. Project subscriptions store the
        // project id here; legacy/user subscriptions store the user id.
        referenceId: text("reference_id").notNull(),
        stripeCustomerId: text("stripe_customer_id"),
        stripeSubscriptionId: text("stripe_subscription_id"),
        status: text("status").notNull().default("incomplete"),
        periodStart: timestamp("period_start"),
        periodEnd: timestamp("period_end"),
        trialStart: timestamp("trial_start"),
        trialEnd: timestamp("trial_end"),
        cancelAtPeriodEnd: boolean("cancel_at_period_end").notNull().default(false),
        cancelAt: timestamp("cancel_at"),
        canceledAt: timestamp("canceled_at"),
        endedAt: timestamp("ended_at"),
        seats: integer("seats"),
        billingInterval: text("billing_interval"),
        stripeScheduleId: text("stripe_schedule_id"),
        createdAt: timestamp("created_at").defaultNow().notNull(),
        updatedAt: timestamp("updated_at")
            .defaultNow()
            .$onUpdate(() => new Date())
            .notNull(),
    },
    (table) => [
        index("subscription_referenceId_idx").on(table.referenceId),
        index("subscription_stripeSubscriptionId_idx").on(table.stripeSubscriptionId),
    ],
);

export const subscriptionRelations = relations(subscription, ({ one }) => ({
    user: one(user, {
        fields: [subscription.referenceId],
        references: [user.id],
    }),
}));