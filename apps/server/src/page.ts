import { db } from "@sme-suite/db"
import { protectedProcedure } from "./auth"
import { page } from "@sme-suite/db/schema/project"
import { eq, and } from "drizzle-orm";

export const getAllPages = protectedProcedure.page.getAll
    .handler(async ({ input }) => {
        return await db
            .select()
            .from(page)
            .where(
                and(
                    eq(page.projectId, input.projectId)
                )
            )
    })

export const createPage = protectedProcedure.page.create
    .handler(async ({ input, errors }) => {
        // TODO: Validate project ownership first
        
        const values = await db.insert(page).values(input).returning()

        if (!values[0]) {
            throw errors.FAILED_TO_CREATE()
        }

        return values[0]
    })

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export const getOnePage = protectedProcedure.page.getOne
    .handler(async ({ input, errors }) => {
        const foundPage = await db.query.page.findFirst({
            where:
                eq(page.id, input.id),            
        })

        if (!foundPage) {
            throw errors.NOT_FOUND()
        }

        await wait(1000)

        return foundPage
    })

export const getPageBySlug = protectedProcedure.page.getBySlug
    .handler(async ({ input, errors }) => {
        const foundPages = await db
            .select()
            .from(page)
            .where(
                and(
                    eq(page.projectId, input.projectId),
                    eq(page.slug, input.slug)
                )
            )
            .limit(1)

        const foundPage = foundPages[0]

        if (!foundPage) {
            throw errors.NOT_FOUND()
        }

        return foundPage
    })

export const updatePage = protectedProcedure.page.update
    .handler(async ({ input, errors }) => {
        const updated = await db.update(page)
            .set({ 
                content: input.content,
                updatedAt: new Date()
            })
            .where(
                eq(page.id, input.id),
            )
            .returning()

        if (!updated[0]) {
            throw errors.NOT_FOUND()
        }

        return updated[0]
    })

export const deletePage = protectedProcedure.page.delete
    .handler(async ({ input, errors }) => {
        // TODO: Validate project ownership first

        const deleted = await db.delete(page)
            .where(eq(page.id, input.id))
            .returning()

        if (deleted.length === 0) {
            throw errors.NOT_FOUND()
        }

        return { success: true }
    })
