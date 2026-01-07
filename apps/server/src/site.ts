import { db } from "@sme-suite/db"
import { protectedProcedure } from "./auth"
import { site } from "@sme-suite/db/schema/site"
import { eq } from "drizzle-orm";

export const createSite = protectedProcedure.site.create
    .handler(async ({ input, context, errors }) => {
        const userId = context.session.user.id

        const values = await db.insert(site).values({
            userOwnerId: userId,
            ...input
        }).returning()

        /*if (!values || values.length < 1) {
            throw errors.FAILED_TO_CREATE
        }*/

        return values[0]
    })

export const getAllSites = protectedProcedure.site.getAll
    .handler(async ({ context, errors }) => {
        return await db
            .select()
            .from(site)
            .where(
                eq(site.userOwnerId, context.session.user.id))
    })