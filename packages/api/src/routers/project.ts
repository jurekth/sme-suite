import z from "zod";
import { authorizedContractBase } from "./base";
import { PageIdSchema, ProjectDomainIdSchema, ProjectIdSchema, UserIdSchema } from "@sme-suite/domain";
import { BrandingSchema } from "@sme-suite/domain/branding";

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
    branding: BrandingSchema.optional(),
    features: z.object({
        forms: z.boolean().optional(),
        blog: z.boolean().optional(),
    }).optional(),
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

const projectDomainSchema = z.object({
    id: ProjectDomainIdSchema,
    projectId: ProjectIdSchema,
    hostname: z.string(),
    kind: z.literal("www"),
    status: z.enum(["pending_dns", "active", "error", "disabled"]),
    verificationToken: z.string(),
    verifiedAt: z.date().nullable().optional(),
    lastCheckedAt: z.date().nullable().optional(),
    createdAt: z.date(),
    updatedAt: z.date(),
});

const domainDnsRecordSchema = z.object({
    type: z.literal("CNAME"),
    name: z.string(),
    value: z.string(),
    purpose: z.string(),
    required: z.boolean(),
});

const domainDnsConfigSchema = z.object({
    cnameTarget: z.string(),
});

const domainCheckSchema = z.object({
    kind: z.enum(["target", "edge"]),
    status: z.enum(["valid", "missing", "error"]),
    message: z.string(),
    expected: z.array(z.string()),
    actual: z.array(z.string()),
});

const domainResponseSchema = z.object({
    domain: projectDomainSchema.nullable(),
    instructions: z.array(domainDnsRecordSchema),
    dnsConfig: domainDnsConfigSchema,
});

const domainCheckResponseSchema = domainResponseSchema.extend({
    checks: z.array(domainCheckSchema),
    checkedAt: z.date(),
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
        branding: BrandingSchema.optional(),
        features: z.object({
            forms: z.boolean().optional(),
            blog: z.boolean().optional(),
        }).optional(),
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

const getProjectDomain = authorizedContractBase
    .errors({
        NOT_FOUND: {
            message: "Project not found"
        }
    })
    .input(z.object({
        projectId: ProjectIdSchema,
    }))
    .output(domainResponseSchema)

const upsertProjectDomain = authorizedContractBase
    .errors({
        NOT_FOUND: {
            message: "Project not found"
        },
        BAD_REQUEST: {
            message: "Invalid domain"
        },
        CONFLICT: {
            message: "Domain is already connected to another project"
        },
        RATE_LIMITED: {
            message: "Too many domain changes. Try again later"
        },
    })
    .input(z.object({
        projectId: ProjectIdSchema,
        hostname: z.string().min(1).max(253),
    }))
    .output(domainResponseSchema)

const checkProjectDomain = authorizedContractBase
    .errors({
        NOT_FOUND: {
            message: "Domain not found"
        },
        RATE_LIMITED: {
            message: "Too many DNS checks. Try again later"
        },
    })
    .input(z.object({
        projectId: ProjectIdSchema,
    }))
    .output(domainCheckResponseSchema)

const deleteProjectDomain = authorizedContractBase
    .errors({
        NOT_FOUND: {
            message: "Domain not found"
        },
        RATE_LIMITED: {
            message: "Too many domain changes. Try again later"
        },
    })
    .input(z.object({
        projectId: ProjectIdSchema,
    }))
    .output(z.object({ success: z.boolean() }))

const deleteProject = authorizedContractBase
    .errors({
        NOT_FOUND: {
            message: "Project not found"
        },
        FAILED_TO_DELETE: {
            message: "Failed to delete project"
        }
    })
    .input(z.object({
        id: ProjectIdSchema,
    }))
    .output(z.object({ success: z.boolean() }))

export const projectContract = {
    getAll: getAllProjects,
    create: createProject,
    update: updateProject,
    getOne: getOneProject,
    publish: publishProject,
    getDomain: getProjectDomain,
    upsertDomain: upsertProjectDomain,
    checkDomain: checkProjectDomain,
    deleteDomain: deleteProjectDomain,
    delete: deleteProject
}
