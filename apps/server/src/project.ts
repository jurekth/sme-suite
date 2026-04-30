import { db } from "@sme-suite/db"
import { protectedProcedure } from "./auth"
import { project, page, siteLayout } from "@sme-suite/db/schema/project"
import { eq, and } from "drizzle-orm";
import {
    createDefaultFooterContent,
    createDefaultHeaderContent,
    createDefaultHomePageContent,
} from "./default-builder-documents";

export const createProject = protectedProcedure.project.create
    .handler(async ({ input, context }) => {
        const userId = context.session.user.id

        const { name, description, contact } = input
        
        // Settings is stored separately from name (name is its own column)
        const settings = {
            description,
            contact,
            branding: {
                colors: {
                    primary: '#3b82f6',
                    secondary: '#64748b',
                    accent: '#f59e0b',
                    background: '#ffffff',
                    foreground: '#0f172a',
                },
                typography: {
                    headingFont: 'Inter',
                    bodyFont: 'Inter',
                    baseSize: 16,
                    typeScale: 'classic',
                },
                borderRadius: '0.5rem',
                buttonStyle: 'gradient',
                spacing: {
                    containerPadding: '2rem',
                    sectionGap: '4rem',
                },
            }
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
        return await db
            .select()
            .from(project)
            .where(
                eq(project.userOwnerId, context.session.user.id))
    })

export const getOneProject = protectedProcedure.project.getOne
    .handler(async ({ input, context, errors }) => {
        const foundProject = await db.query.project.findFirst({
            where: (project, { eq, and }) => and(
                eq(project.id, input.id),
                eq(project.userOwnerId, context.session.user.id)
            ),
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

        // If settings is being updated, we need to merge with existing settings
        // to avoid overwriting other settings fields (e.g., when only branding is updated)
        let updateData = data;
        if (data.settings) {
            const [existing] = await db
                .select({ settings: project.settings })
                .from(project)
                .where(and(
                    eq(project.id, id),
                    eq(project.userOwnerId, context.session.user.id)
                ))
                .limit(1);

            const existingSettings = (existing?.settings ?? {}) as Record<string, unknown>;
            const mergedSettings = { ...existingSettings, ...data.settings };

            const { settings: _settings, ...rest } = data;
            updateData = { ...rest, settings: mergedSettings as any };
        }

        const [updatedProject] = await db
            .update(project)
            .set(updateData as any)
            .where(and(
                eq(project.id, id),
                eq(project.userOwnerId, context.session.user.id)
            ))
            .returning()

        if (!updatedProject) {
            throw errors.NOT_FOUND()
        }

        return updatedProject
    })

export const deleteProject = protectedProcedure.project.delete
    .handler(async ({ input, context, errors }) => {
        const { id } = input

        const [deleted] = await db
            .delete(project)
            .where(and(
                eq(project.id, id),
                eq(project.userOwnerId, context.session.user.id)
            ))
            .returning()

        if (!deleted) {
            throw errors.NOT_FOUND()
        }

        return { success: true }
    })

export const publishProject = protectedProcedure.project.publish
    .handler(async ({ input, context, errors }) => {
        const { id, publish } = input

        const [updatedProject] = await db
            .update(project)
            .set({
                isPublished: publish,
                publishedAt: publish ? new Date() : null,
            })
            .where(and(
                eq(project.id, id),
                eq(project.userOwnerId, context.session.user.id)
            ))
            .returning()

        if (!updatedProject) {
            throw errors.NOT_FOUND()
        }

        return updatedProject
    })
