import { db } from "@sme-suite/db";
import { siteLayout, type SiteLayoutSlot } from "@sme-suite/db/schema/project";
import { and, eq, sql } from "drizzle-orm";

import { assertOwnedProject, protectedProcedure } from "./auth";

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

export const getSiteLayouts = protectedProcedure.siteLayout.getAll.handler(async ({ input, context, errors }) => {
    const ownedProject = await assertOwnedProject(
        input.projectId,
        context.session.user.id,
        () => errors.FORBIDDEN(),
    );

    const rows = await db
        .select()
        .from(siteLayout)
        .where(eq(siteLayout.projectId, ownedProject.id));

    return toSiteLayoutMap(rows);
});

export const getSiteLayoutBySlot = protectedProcedure.siteLayout.getBySlot.handler(async ({ input, context, errors }) => {
    const ownedProject = await assertOwnedProject(
        input.projectId,
        context.session.user.id,
        () => errors.FORBIDDEN(),
    );

    const row = await db.query.siteLayout.findFirst({
        where: and(
            eq(siteLayout.projectId, ownedProject.id),
            eq(siteLayout.slot, input.slot),
        ),
    });

    return row ?? null;
});

export const upsertSiteLayout = protectedProcedure.siteLayout.upsert.handler(async ({ input, context, errors }) => {
    const ownedProject = await assertOwnedProject(
        input.projectId,
        context.session.user.id,
        () => errors.FORBIDDEN(),
    );

    // Editor edits land in `draftContent`, not the published `content`. New
    // layout rows keep the empty default for `content` until first publish; on
    // an existing row, null the draft when it equals the published version.
    const serialized = JSON.stringify(input.content ?? null);
    const [row] = await db
        .insert(siteLayout)
        .values({
            projectId: ownedProject.id,
            slot: input.slot as SiteLayoutSlot,
            draftContent: input.content,
            updatedAt: new Date(),
        })
        .onConflictDoUpdate({
            target: [siteLayout.projectId, siteLayout.slot],
            set: {
                draftContent: sql`CASE WHEN ${siteLayout.content} IS NOT DISTINCT FROM ${serialized}::jsonb THEN NULL ELSE ${serialized}::jsonb END`,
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
