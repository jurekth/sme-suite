import z from "zod";
import { authorizedContractBase } from "./base";
import { PageIdSchema, ProjectIdSchema, UserIdSchema } from "@sme-suite/domain";


const projectSelectSchema = z.object({
    id: ProjectIdSchema,
    name: z.string(),
    userOwnerId: UserIdSchema,
    settings: z.any().optional(), // Using any for jsonb, can be refined
});

export const pageSelectSchema = z.object({
    id: PageIdSchema,
    projectId: ProjectIdSchema,
    name: z.string(),
    slug: z.string(),
    content: z.any().optional(), // Using any for jsonb, can be refined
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
        domains: z.array(z.string()).optional(),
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
        pages: z.array(pageSelectSchema.strict())
    }))

export const projectContract = {
    getAll: getAllProjects,
    create: createProject,
    update: updateProject,
    getOne: getOneProject
}
