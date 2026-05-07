import { db } from "@sme-suite/db";
import { page } from "@sme-suite/db/schema/project";
import { siteLayout, type SiteLayoutSlot } from "@sme-suite/db/schema/project";
import { and, eq } from "drizzle-orm";

import { assertOwnedProject, protectedProcedure } from "./auth";
import { env } from "@sme-suite/env/server";
import { generateWebsitePage } from "./page-generator";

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

        const updated = await db.update(page)
            .set({
                content: input.content,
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

            const nextContent = {
                ...(isRecord(foundPage.content) ? foundPage.content : {}),
                page: generation.generatedPage,
            };

            const updated = await db.update(page)
                .set({
                    content: nextContent,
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
                        content: generatedHeader,
                        updatedAt: new Date(),
                    })
                    .onConflictDoUpdate({
                        target: [siteLayout.projectId, siteLayout.slot],
                        set: {
                            content: generatedHeader,
                            updatedAt: new Date(),
                        },
                    })
                    .returning();
                generatedHeader = (upsertedHeader?.content ?? generatedHeader) as typeof generatedHeader;
            }

            if (generatedFooter) {
                const [upsertedFooter] = await db
                    .insert(siteLayout)
                    .values({
                        projectId: ownedProject.id,
                        slot: "footer" as SiteLayoutSlot,
                        content: generatedFooter,
                        updatedAt: new Date(),
                    })
                    .onConflictDoUpdate({
                        target: [siteLayout.projectId, siteLayout.slot],
                        set: {
                            content: generatedFooter,
                            updatedAt: new Date(),
                        },
                    })
                    .returning();
                generatedFooter = (upsertedFooter?.content ?? generatedFooter) as typeof generatedFooter;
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

export const pageRouter = {
    getAll: getAllPages,
    create: createPage,
    getOne: getOnePage,
    getBySlug: getPageBySlug,
    update: updatePage,
    generate: generatePage,
    delete: deletePage,
};
