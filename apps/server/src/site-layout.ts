import { db } from "@sme-suite/db";
import { siteLayout, type SiteLayoutSlot } from "@sme-suite/db/schema/project";
import { and, eq } from "drizzle-orm";

import { ownedProjectProcedure } from "./auth";

const EMPTY_SITE_LAYOUTS = {
    header: null,
    footer: null,
} as const;

function toSiteLayoutMap(rows: Array<typeof siteLayout.$inferSelect>) {
    return rows.reduce<{
        header: typeof siteLayout.$inferSelect | null;
        footer: typeof siteLayout.$inferSelect | null;
    }>((acc, row) => {
        if (row.slot === "header" || row.slot === "footer") {
            acc[row.slot] = row;
        }

        return acc;
    }, { ...EMPTY_SITE_LAYOUTS });
}

export const getSiteLayouts = ownedProjectProcedure.siteLayout.getAll.handler(async ({ context }) => {
    const rows = await db
        .select()
        .from(siteLayout)
        .where(eq(siteLayout.projectId, context.project.id));

    return toSiteLayoutMap(rows);
});

export const getSiteLayoutBySlot = ownedProjectProcedure.siteLayout.getBySlot.handler(async ({ input, context }) => {
    const row = await db.query.siteLayout.findFirst({
        where: and(
            eq(siteLayout.projectId, context.project.id),
            eq(siteLayout.slot, input.slot),
        ),
    });

    return row ?? null;
});

export const upsertSiteLayout = ownedProjectProcedure.siteLayout.upsert.handler(async ({ input, context, errors }) => {
    const [row] = await db
        .insert(siteLayout)
        .values({
            projectId: context.project.id,
            slot: input.slot as SiteLayoutSlot,
            content: input.content,
            updatedAt: new Date(),
        })
        .onConflictDoUpdate({
            target: [siteLayout.projectId, siteLayout.slot],
            set: {
                content: input.content,
                updatedAt: new Date(),
            },
        })
        .returning();

    if (!row) {
        throw errors.FAILED_TO_SAVE();
    }

    return row;
});

export const siteLayoutRouter = {
    getAll: getSiteLayouts,
    getBySlot: getSiteLayoutBySlot,
    upsert: upsertSiteLayout,
};
