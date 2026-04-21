import z from "zod";
import { authorizedContractBase } from "./base";
import { PageIdSchema, ProjectIdSchema, UserIdSchema } from "@sme-suite/domain";
import { brandingSchema } from "@sme-suite/db/schema/settings";

const projectSettingsSchema = z.object({
    description: z.string().optional(),
    contact: z.object({
        email: z.string().optional(),
        phone: z.string().optional(),
        address: z.string().optional(),
    }).optional(),
    seo: z.object({
        title: z.string().optional(),
        description: z.string().optional(),
    }).optional(),
    i18n: z.object({
        defaultLocale: z.string().min(2),
        locales: z.array(z.string().min(2)).min(1),
    }).optional(),
    domains: z.array(z.string()).optional(),
    branding: brandingSchema.optional(),
});

const projectSelectSchema = z.object({
    id: ProjectIdSchema,
    name: z.string(),
    userOwnerId: UserIdSchema,
    settings: projectSettingsSchema.nullable().optional(),
    subdomain: z.string().nullable().optional(),
    isPublished: z.boolean(),
    publishedAt: z.date().nullable().optional(),
});

export const pageSelectSchema = z.object({
    id: PageIdSchema,
    projectId: ProjectIdSchema,
    name: z.string(),
    slug: z.string(),
    content: z.unknown().nullable().optional(),
    updatedAt: z.date().nullable().optional(),
});


const projectInsertSchema = z.object({
    name: z.string(),
    description: z.string().optional(),
    contact: z.object({
        email: z.email().optional().or(z.literal('')),
        phone: z.string().optional(),
        address: z.string().optional(),
    }).optional(),
});

const projectUpdateSchema = z.object({
    id: ProjectIdSchema,
    name: z.string().optional(),
    subdomain: z.string()
        .min(3, "Subdomain must be at least 3 characters")
        .max(63, "Subdomain must be at most 63 characters")
        .regex(/^[a-z0-9]([a-z0-9-]*[a-z0-9])?$/, "Invalid subdomain format")
        .nullable()
        .optional(),
    isPublished: z.boolean().optional(),
    settings: z.object({
        description: z.string().optional(),
        contact: z.object({
            email: z.email().optional().or(z.literal('')),
            phone: z.string().optional(),
            address: z.string().optional(),
        }).optional(),
        seo: z.object({
            title: z.string().optional(),
            description: z.string().optional(),
        }).optional(),
        i18n: z.object({
            defaultLocale: z.string().min(2),
            locales: z.array(z.string().min(2)).min(1),
        }).optional(),
        domains: z.array(z.string()).optional(),
        branding: brandingSchema.optional(),
    }).optional(),
});

const getAllProjects = authorizedContractBase
    .input(z.void())
    .output(z.array(projectSelectSchema))

const createProject = authorizedContractBase
    .errors({
        FAILED_TO_CREATE: {
            message: "Could not create project"
        }
    })
    .input(projectInsertSchema)
    .output(projectSelectSchema.optional())

const updateProject = authorizedContractBase
    .errors({
        NOT_FOUND: {
            message: "Project not found"
        },
        FAILED_TO_UPDATE: {
            message: "Failed to update project"
        }
    })
    .input(projectUpdateSchema)
    .output(projectSelectSchema)

const getOneProject = authorizedContractBase
    .errors({
        NOT_FOUND: {
            message: "Project not found"
        }
    })
    .input(z.object({
        id: ProjectIdSchema
    }))
    .output(projectSelectSchema.extend({
        pages: z.array(pageSelectSchema)
    }))

const publishProject = authorizedContractBase
    .errors({
        NOT_FOUND: {
            message: "Project not found"
        },
        FAILED_TO_PUBLISH: {
            message: "Failed to publish project"
        }
    })
    .input(z.object({
        id: ProjectIdSchema,
        publish: z.boolean(), // true = publish, false = unpublish
    }))
    .output(projectSelectSchema)

export const projectContract = {
    getAll: getAllProjects,
    create: createProject,
    update: updateProject,
    getOne: getOneProject,
    publish: publishProject
}
