import { db } from "@sme-suite/db";
import { page } from "@sme-suite/db/schema/project";
import { siteLayout, type SiteLayoutSlot } from "@sme-suite/db/schema/project";
import { and, eq, sql } from "drizzle-orm";

import { assertOwnedProject, protectedProcedure } from "./auth";
import { env } from "@sme-suite/env/server";
import { generateWebsitePage } from "./page-generator";
import { consume } from "./rate-limit";

function isRecord(value: unknown): value is Record<string, unknown> {
        return !!value && typeof value === "object" && !Array.isArray(value);
}

export const getAllPages = protectedProcedure.page.getAll.handler(async ({ input, context, errors }) => {
        const ownedProject = await assertOwnedProject(
            input.projectId,
            context.session.user.id,
            () => errors.FORBIDDEN(),
        );

        return await db
            .select()
            .from(page)
            .where(eq(page.projectId, ownedProject.id));
    });

export const createPage = protectedProcedure.page.create.handler(async ({ input, errors, context }) => {
        const ownedProject = await assertOwnedProject(
            input.projectId,
            context.session.user.id,
            () => errors.FORBIDDEN(),
        );

        const values = await db.insert(page).values({
            ...input,
            projectId: ownedProject.id,
        }).returning();

        if (!values[0]) {
            throw errors.FAILED_TO_CREATE();
        }

        return values[0];
    });

export const getOnePage = protectedProcedure.page.getOne.handler(async ({ input, errors, context }) => {
        const ownedProject = await assertOwnedProject(
            input.projectId,
            context.session.user.id,
            () => errors.FORBIDDEN(),
        );

        const foundPage = await db.query.page.findFirst({
            where: and(
                eq(page.id, input.id),
                eq(page.projectId, ownedProject.id),
            ),
        });

        if (!foundPage) {
            throw errors.NOT_FOUND();
        }

        return foundPage;
    });

export const getPageBySlug = protectedProcedure.page.getBySlug.handler(async ({ input, errors, context }) => {
        const ownedProject = await assertOwnedProject(
            input.projectId,
            context.session.user.id,
            () => errors.FORBIDDEN(),
        );

        const foundPage = await db.query.page.findFirst({
            where: and(
                eq(page.projectId, ownedProject.id),
                eq(page.slug, input.slug),
            ),
        });

        if (!foundPage) {
            throw errors.NOT_FOUND();
        }

        return foundPage;
    });

export const updatePage = protectedProcedure.page.update.handler(async ({ input, errors, context }) => {
        const ownedProject = await assertOwnedProject(
            input.projectId,
            context.session.user.id,
            () => errors.FORBIDDEN(),
        );

        // Editor edits land in `draftContent`, not the published `content`.
        // If the incoming draft equals the published version (e.g. the user
        // reverted), store null so it isn't counted as an unpublished change.
        const serialized = JSON.stringify(input.content ?? null);
        const updated = await db.update(page)
            .set({
                draftContent: sql`CASE WHEN ${page.content} IS NOT DISTINCT FROM ${serialized}::jsonb THEN NULL ELSE ${serialized}::jsonb END`,
                updatedAt: new Date(),
            })
            .where(
                and(
                    eq(page.id, input.id),
                    eq(page.projectId, ownedProject.id),
                ),
            )
            .returning();

        if (!updated[0]) {
            throw errors.NOT_FOUND();
        }

        return updated[0];
    });

export const generatePage = protectedProcedure.page.generate.handler(async ({ input, errors, context }) => {
        const ownedProject = await assertOwnedProject(
            input.projectId,
            context.session.user.id,
            () => errors.FORBIDDEN(),
        );

        if (!env.OPENROUTER_API_KEY) {
            throw errors.AI_NOT_CONFIGURED();
        }

        if (!(await consume(`page:generate:${context.session.user.id}`, 10, 60_000))) {
            throw errors.RATE_LIMITED();
        }

        const foundPage = await db.query.page.findFirst({
            where: and(
                eq(page.id, input.id),
                eq(page.projectId, ownedProject.id),
            ),
        });

        if (!foundPage) {
            throw errors.NOT_FOUND();
        }

        try {
            const projectSettings = isRecord(ownedProject.settings)
                ? ownedProject.settings
                : {};
            const contact = isRecord(projectSettings.contact)
                ? projectSettings.contact
                : {};

            const generation = await generateWebsitePage({
                projectName: ownedProject.name,
                pageName: foundPage.name,
                pageSlug: foundPage.slug,
                projectDescription:
                    typeof projectSettings.description === "string"
                        ? projectSettings.description
                        : undefined,
                contactEmail:
                    typeof contact.email === "string" ? contact.email : undefined,
                contactPhone:
                    typeof contact.phone === "string" ? contact.phone : undefined,
                contactAddress:
                    typeof contact.address === "string" ? contact.address : undefined,
                prompt: input.prompt,
            });

            // Generation is an edit: write to the draft, based on the current
            // editor view (existing draft if any, else the published content).
            const editorBase = foundPage.draftContent ?? foundPage.content;
            const nextContent = {
                ...(isRecord(editorBase) ? editorBase : {}),
                page: generation.generatedPage,
            };

            const updated = await db.update(page)
                .set({
                    draftContent: nextContent,
                    updatedAt: new Date(),
                })
                .where(
                    and(
                        eq(page.id, input.id),
                        eq(page.projectId, ownedProject.id),
                    ),
                )
                .returning();

            if (!updated[0]) {
                throw errors.NOT_FOUND();
            }

            let generatedHeader = generation.generatedHeader;
            let generatedFooter = generation.generatedFooter;

            if (generatedHeader) {
                const [upsertedHeader] = await db
                    .insert(siteLayout)
                    .values({
                        projectId: ownedProject.id,
                        slot: "header" as SiteLayoutSlot,
                        draftContent: generatedHeader,
                        updatedAt: new Date(),
                    })
                    .onConflictDoUpdate({
                        target: [siteLayout.projectId, siteLayout.slot],
                        set: {
                            draftContent: generatedHeader,
                            updatedAt: new Date(),
                        },
                    })
                    .returning();
                generatedHeader = (upsertedHeader?.draftContent ?? generatedHeader) as typeof generatedHeader;
            }

            if (generatedFooter) {
                const [upsertedFooter] = await db
                    .insert(siteLayout)
                    .values({
                        projectId: ownedProject.id,
                        slot: "footer" as SiteLayoutSlot,
                        draftContent: generatedFooter,
                        updatedAt: new Date(),
                    })
                    .onConflictDoUpdate({
                        target: [siteLayout.projectId, siteLayout.slot],
                        set: {
                            draftContent: generatedFooter,
                            updatedAt: new Date(),
                        },
                    })
                    .returning();
                generatedFooter = (upsertedFooter?.draftContent ?? generatedFooter) as typeof generatedFooter;
            }

            return {
                page: updated[0],
                generatedPage: generation.generatedPage,
                generatedHeader,
                generatedFooter,
                generatedBranding: generation.generatedBranding,
                nested: generation.nested,
                promptVersion: generation.promptVersion,
            };
        } catch (error) {
            console.error("[page.generate]", error);
            throw errors.GENERATION_FAILED();
        }
    });

export const deletePage = protectedProcedure.page.delete.handler(async ({ input, errors, context }) => {
        const ownedProject = await assertOwnedProject(
            input.projectId,
            context.session.user.id,
            () => errors.FORBIDDEN(),
        );

        const deleted = await db.delete(page)
            .where(
                and(
                    eq(page.id, input.id),
                    eq(page.projectId, ownedProject.id),
                ),
            )
            .returning();

        if (!deleted[0]) {
            throw errors.NOT_FOUND();
        }

        return { success: true };
    });

export const setPageVisibility = protectedProcedure.page.setVisibility.handler(async ({ input, errors, context }) => {
        const ownedProject = await assertOwnedProject(
            input.projectId,
            context.session.user.id,
            () => errors.FORBIDDEN(),
        );

        const updated = await db.update(page)
            .set({
                isPrivate: input.isPrivate,
                updatedAt: new Date(),
            })
            .where(
                and(
                    eq(page.id, input.id),
                    eq(page.projectId, ownedProject.id),
                ),
            )
            .returning();

        if (!updated[0]) {
            throw errors.NOT_FOUND();
        }

        return updated[0];
    });

export const pageRouter = {
    getAll: getAllPages,
    create: createPage,
    getOne: getOnePage,
    getBySlug: getPageBySlug,
    update: updatePage,
    generate: generatePage,
    delete: deletePage,
    setVisibility: setPageVisibility,
};
