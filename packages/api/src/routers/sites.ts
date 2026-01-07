import { site } from "@sme-suite/db/schema/site"
import z from "zod";
import { createInsertSchema } from "drizzle-zod";
import { authorizedContractBase } from "./base";

const siteSchema = createInsertSchema(site)

const getAllSites = authorizedContractBase
    .input(z.void())
    .output(z.array(siteSchema))

const createSite = authorizedContractBase
    .errors({
        FAILED_TO_CREATE: {
            message: "Could not create site"
        }
    })
    .input(siteSchema.omit({ id: true, userOwnerId: true }))
    .output(siteSchema.optional())

export const siteContract = {
    getAll: getAllSites,
    create: createSite
}
   
