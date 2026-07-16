import { db } from "@sme-suite/db"
import { enqueue } from "@sme-suite/queue"
import { protectedProcedure, assertProjectAccess } from "./auth"
import { getProjectPlan } from "./plan"
import { project, page, siteLayout, projectMember } from "@sme-suite/db/schema/project"
import { eq, or, inArray, and, isNotNull, sql } from "drizzle-orm";
import {
    createDefaultFooterContent,
    createDefaultHeaderContent,
    createDefaultHomePageContent,
} from "./default-builder-documents";
import { DEFAULT_BRANDING } from "@sme-suite/domain/branding";
import { mergeProjectSettingsStorage, normalizeProjectSettingsStorage } from "@sme-suite/domain/project-settings";

export const createProject = protectedProcedure.project.create
    .handler(async ({ input, context }) => {
        const userId = context.session.user.id

        const { name, description, contact } = input
        
        // Settings is stored separately from name (name is its own column)
        const settings = {
            description,
            contact,
                branding: DEFAULT_BRANDING
        }

        const values = await db.insert(project).values({
            userOwnerId: userId,
            name,
            // Cast needed due to Drizzle jsonb type inference limitations
            settings: settings as any
        }).returning()

        const newProject = values[0]

        if (newProject) {
            // Create default Home page
            await db.insert(page).values({
                projectId: newProject.id,
                name: "Home",
                slug: "",
                content: createDefaultHomePageContent(name)
            })

            await db.insert(siteLayout).values([
                {
                    projectId: newProject.id,
                    slot: "header",
                    content: createDefaultHeaderContent(name),
                },
                {
                    projectId: newProject.id,
                    slot: "footer",
                    content: createDefaultFooterContent(name),
                },
            ])
        }

        return newProject
    })

export const getAllProjects = protectedProcedure.project.getAll
    .handler(async ({ context }) => {
        const userId = context.session.user.id

        // Owned projects plus projects the user has been added to as a member.
        const memberProjectIds = db
            .select({ id: projectMember.projectId })
            .from(projectMember)
            .where(eq(projectMember.userId, userId))

        return await db
            .select()
            .from(project)
            .where(or(
                eq(project.userOwnerId, userId),
                inArray(project.id, memberProjectIds),
            ))
    })

export const getOneProject = protectedProcedure.project.getOne
    .handler(async ({ input, context, errors }) => {
        // Authorize owner or member (throws NOT_FOUND when no access).
        await assertProjectAccess(input.id, context.session.user.id, errors.NOT_FOUND)

        const foundProject = await db.query.project.findFirst({
            where: eq(project.id, input.id),
            with: {
                pages: true
            }
        })

        if (!foundProject) {
            throw errors.NOT_FOUND()
        }

        return foundProject
    })

export const updateProject = protectedProcedure.project.update
    .handler(async ({ input, context, errors }) => {
        const { id, ...data } = input

        // Authorize owner or member before mutating.
        await assertProjectAccess(id, context.session.user.id, errors.NOT_FOUND)

        // If settings is being updated, we need to merge with existing settings
        // to avoid overwriting other settings fields (e.g., when only branding is updated)
        let updateData = data;
        if (data.settings) {
            const [existing] = await db
                .select({ settings: project.settings })
                .from(project)
                .where(eq(project.id, id))
                .limit(1);

            const mergedSettings = mergeProjectSettingsStorage(existing?.settings, data.settings);

            const { settings: _settings, ...rest } = data;
            updateData = { ...rest, settings: mergedSettings as any };
        }

        const [updatedProject] = await db
            .update(project)
            .set(updateData as any)
            .where(eq(project.id, id))
            .returning()

        if (!updatedProject) {
            throw errors.NOT_FOUND()
        }

        return updatedProject
    })

export const deleteProject = protectedProcedure.project.delete
    .handler(async ({ input, context, errors }) => {
        const { id } = input

        // Owner-only: only the project owner may delete the project.
        await assertProjectAccess(id, context.session.user.id, errors.NOT_FOUND, {
            requireOwner: true,
        })

        const [deleted] = await db
            .delete(project)
            .where(eq(project.id, id))
            .returning()

        if (!deleted) {
            throw errors.NOT_FOUND()
        }

        return { success: true }
    })

export const getProjectPlanHandler = protectedProcedure.project.getPlan
    .handler(async ({ input, context, errors }) => {
        // Any member can read the project's plan (drives client-side gating).
        await assertProjectAccess(input.projectId, context.session.user.id, errors.NOT_FOUND)

        return { planId: await getProjectPlan(input.projectId) }
    })

export const publishProject = protectedProcedure.project.publish
    .handler(async ({ input, context, errors }) => {
        const { id, publish } = input

        // Authorize owner or member before mutating.
        await assertProjectAccess(id, context.session.user.id, errors.NOT_FOUND)

        if (publish) {
            // Promote drafts -> live for every page/layout that has unpublished
            // edits, then clear the draft columns. `content = draftContent`
            // only where draftContent is non-null leaves untouched docs alone.
            await db
                .update(page)
                .set({ content: sql`${page.draftContent}`, draftContent: null })
                .where(and(eq(page.projectId, id), isNotNull(page.draftContent)))

            await db
                .update(siteLayout)
                .set({ content: sql`${siteLayout.draftContent}`, draftContent: null })
                .where(and(eq(siteLayout.projectId, id), isNotNull(siteLayout.draftContent)))
        }

        const [updatedProject] = await db
            .update(project)
            .set({
                isPublished: publish,
                publishedAt: publish ? new Date() : null,
            })
            .where(eq(project.id, id))
            .returning()

        if (!updatedProject) {
            throw errors.NOT_FOUND()
        }

        // Publishing/unpublishing changes what the public site serves, so the
        // edge cache for this project must be purged. Done out-of-band on the
        // queue so the request doesn't block on the cache provider.
        await enqueue("publish", { projectId: id, publish })

        return updatedProject
    })

export const discardProjectDraft = protectedProcedure.project.discardDraft
    .handler(async ({ input, context, errors }) => {
        const { projectId } = input

        await assertProjectAccess(projectId, context.session.user.id, errors.NOT_FOUND)

        // Revert the editor to the published version by dropping all draft edits.
        const revertedPages = await db
            .update(page)
            .set({ draftContent: null })
            .where(and(eq(page.projectId, projectId), isNotNull(page.draftContent)))
            .returning({ id: page.id })

        const revertedLayouts = await db
            .update(siteLayout)
            .set({ draftContent: null })
            .where(and(eq(siteLayout.projectId, projectId), isNotNull(siteLayout.draftContent)))
            .returning({ id: siteLayout.id })

        return { discarded: revertedPages.length + revertedLayouts.length }
    })

export const getProjectPublishState = protectedProcedure.project.publishState
    .handler(async ({ input, context, errors }) => {
        const { projectId } = input

        const { project: found } = await assertProjectAccess(
            projectId,
            context.session.user.id,
            errors.NOT_FOUND,
        )

        // A page/layout is "dirty" iff its draftContent column is non-null.
        const [pageChanges] = await db
            .select({ count: sql<number>`count(*)::int` })
            .from(page)
            .where(and(eq(page.projectId, projectId), isNotNull(page.draftContent)))

        const [layoutChanges] = await db
            .select({ count: sql<number>`count(*)::int` })
            .from(siteLayout)
            .where(and(eq(siteLayout.projectId, projectId), isNotNull(siteLayout.draftContent)))

        const changeCount = (pageChanges?.count ?? 0) + (layoutChanges?.count ?? 0)

        return {
            isPublished: found.isPublished,
            publishedAt: found.publishedAt,
            changeCount,
            hasChanges: changeCount > 0,
        }
    })
