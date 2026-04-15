import { db } from "@sme-suite/db"
import { protectedProcedure } from "./auth"
import { project, page } from "@sme-suite/db/schema/project"
import { eq, and } from "drizzle-orm";

export const createProject = protectedProcedure.project.create
    .handler(async ({ input, context }) => {
        const userId = context.session.user.id

        const { name, description, contact } = input
        
        // Settings is stored separately from name (name is its own column)
        const settings = {
            description,
            contact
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
                content: {
                    rootOrder: ["section-hero"],
                    nodes: {
                        "section-hero": {
                            id: "section-hero",
                            type: "SECTION",
                            sectionType: "hero",
                            variantId: "hero-centered",
                            settings: { alignment: "center" },
                            slots: { body: [], actions: [] }
                        }
                    }
                } as any
            })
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

        const [updatedProject] = await db
            .update(project)
            // Cast needed due to Drizzle jsonb type inference limitations
            .set(data as any)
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
