import z from "zod";
import { ProjectIdSchema, SiteLayoutIdSchema } from "@sme-suite/domain";

import { authorizedContractBase } from "./base";

export const siteLayoutSlotSchema = z.enum(["header", "footer"]);

export const builderDocumentSchema = z.object({
    rootOrder: z.array(z.string()),
    nodes: z.record(z.string(), z.unknown()),
});

export const siteLayoutSelectSchema = z.object({
    id: SiteLayoutIdSchema,
    projectId: ProjectIdSchema,
    slot: siteLayoutSlotSchema,
    content: z.unknown(),
    // Unpublished editor edits; the editor reads `draftContent ?? content`.
    draftContent: z.unknown().nullable().optional(),
    updatedAt: z.date().nullable().optional(),
});

export const siteLayoutMapSchema = z.object({
    header: siteLayoutSelectSchema.nullable(),
    footer: siteLayoutSelectSchema.nullable(),
});

const getSiteLayouts = authorizedContractBase
    .input(z.object({
        projectId: ProjectIdSchema,
    }))
    .output(siteLayoutMapSchema);

const getSiteLayoutBySlot = authorizedContractBase
    .input(z.object({
        projectId: ProjectIdSchema,
        slot: siteLayoutSlotSchema,
    }))
    .output(siteLayoutSelectSchema.nullable());

const upsertSiteLayout = authorizedContractBase
    .errors({
        FAILED_TO_SAVE: {
            message: "Could not save site layout",
        },
    })
    .input(z.object({
        projectId: ProjectIdSchema,
        slot: siteLayoutSlotSchema,
        content: builderDocumentSchema,
    }))
    .output(siteLayoutSelectSchema);

export const siteLayoutContract = {
    getAll: getSiteLayouts,
    getBySlot: getSiteLayoutBySlot,
    upsert: upsertSiteLayout,
};
