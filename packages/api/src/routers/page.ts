import z from "zod";
import { authorizedContractBase } from "./base";
import { PageIdSchema, ProjectIdSchema } from "@sme-suite/domain";
import { BrandingSchema } from "@sme-suite/domain/branding";



// Manually defining schemas to avoid drizzle-zod type mismatches
const pageSelectSchema = z.object({
    id: PageIdSchema,
    name: z.string(),
    slug: z.string(),
    content: z.unknown().nullable(),
    // Unpublished editor edits; the editor reads `draftContent ?? content`.
    draftContent: z.unknown().nullable().optional(),
    // When true, the page is excluded from the public site.
    isPrivate: z.boolean(),
});

const pageInsertSchema = z.object({
    projectId: ProjectIdSchema,
    name: z.string(),
    slug: z.string(),
});

const getAllPages = authorizedContractBase
    .input(z.object({
        projectId: ProjectIdSchema
    }))
    .output(z.array(pageSelectSchema))

const getOnePage = authorizedContractBase
    .errors({
        NOT_FOUND: {
            message: "Page not found"
        }
    })
    .input(z.object({
        projectId: ProjectIdSchema,
        id: PageIdSchema,
    }))
    .output(pageSelectSchema)

const getPageBySlug = authorizedContractBase
    .errors({
        NOT_FOUND: {
            message: "Page not found"
        }
    })
    .input(z.object({
        projectId: ProjectIdSchema,
        slug: z.string()
    }))
    .output(pageSelectSchema)

const createPage = authorizedContractBase
    .errors({
        FAILED_TO_CREATE: {
            message: "Could not create page"
        }
    })
    .input(pageInsertSchema)
    .output(pageSelectSchema)

const updatePage = authorizedContractBase
    .errors({
        NOT_FOUND: {
            message: "Page not found"
        },
        FAILED_TO_UPDATE: {
            message: "Could not update page"
        }
    })
    .input(z.object({
        id: PageIdSchema,
        projectId: ProjectIdSchema,
        content: z.unknown()
    }))
    .output(pageSelectSchema)

const generatePage = authorizedContractBase
    .errors({
        NOT_FOUND: {
            message: "Page not found"
        },
        AI_NOT_CONFIGURED: {
            message: "AI generation is not configured"
        },
        GENERATION_FAILED: {
            message: "Failed to generate page"
        },
        RATE_LIMITED: {
            message: "Too many generation requests. Please slow down."
        },
    })
    .input(z.object({
        id: PageIdSchema,
        projectId: ProjectIdSchema,
        prompt: z.string().min(20).max(4000),
    }))
    .output(z.object({
        page: pageSelectSchema,
        generatedPage: z.object({
            rootOrder: z.array(z.string()),
            nodes: z.record(z.string(), z.unknown()),
        }),
        generatedHeader: z.object({
            rootOrder: z.array(z.string()),
            nodes: z.record(z.string(), z.unknown()),
        }).nullable(),
        generatedFooter: z.object({
            rootOrder: z.array(z.string()),
            nodes: z.record(z.string(), z.unknown()),
        }).nullable(),
        generatedBranding: BrandingSchema,
        nested: z.unknown(),
        promptVersion: z.literal(7),
    }))

const deletePage = authorizedContractBase
    .errors({
        NOT_FOUND: {
            message: "Page not found"
        }
    })
    .input(z.object({
        projectId: ProjectIdSchema,
        id: PageIdSchema,
    }))
    .output(z.object({
        success: z.boolean()
    }))

const setPageVisibility = authorizedContractBase
    .errors({
        NOT_FOUND: {
            message: "Page not found"
        },
        FAILED_TO_UPDATE: {
            message: "Could not update page"
        }
    })
    .input(z.object({
        projectId: ProjectIdSchema,
        id: PageIdSchema,
        isPrivate: z.boolean(),
    }))
    .output(pageSelectSchema)

export const pageContract = {
    getAll: getAllPages,
    getOne: getOnePage,
    getBySlug: getPageBySlug,
    create: createPage,
    update: updatePage,
    generate: generatePage,
    delete: deletePage,
    setVisibility: setPageVisibility,
}
