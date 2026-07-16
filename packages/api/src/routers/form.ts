import z from "zod";
import { FormIdSchema, ProjectIdSchema, SubmissionIdSchema } from "@sme-suite/domain";
import { authorizedContractBase } from "./base";

const formFieldTypeSchema = z.enum(["text", "email", "phone", "textarea", "select", "checkbox"]);
const formStatusSchema = z.enum(["active", "archived"]);
const formSubmissionStatusSchema = z.enum(["new", "read", "archived", "spam"]);

export const formFieldOptionSchema = z.object({
    id: z.string().min(1),
    label: z.string().min(1),
    value: z.string().min(1),
});

export const formFieldSchema = z.object({
    id: z.string().min(1),
    type: formFieldTypeSchema,
    label: z.string().min(1),
    placeholder: z.string().optional(),
    helpText: z.string().optional(),
    required: z.boolean(),
    options: z.array(formFieldOptionSchema).optional(),
});

export const formSchema = z.object({
    version: z.literal(1),
    fields: z.array(formFieldSchema),
});

export const formSettingsSchema = z.object({
    successMessage: z.string().optional(),
    submitLabel: z.string().optional(),
    notificationEmail: z.string().optional(),
});

export const formSelectSchema = z.object({
    id: FormIdSchema,
    projectId: ProjectIdSchema,
    name: z.string(),
    schema: formSchema,
    settings: formSettingsSchema,
    status: formStatusSchema,
    createdAt: z.date(),
    updatedAt: z.date(),
});

export const formSubmissionSchema = z.object({
    id: SubmissionIdSchema,
    formId: FormIdSchema,
    values: z.record(z.string(), z.unknown()),
    status: formSubmissionStatusSchema,
    pageUrl: z.string().nullable().optional(),
    submittedAt: z.date(),
});

const formUpsertInputSchema = z.object({
    projectId: ProjectIdSchema,
    id: FormIdSchema.optional(),
    name: z.string().min(1),
    schema: formSchema,
    settings: formSettingsSchema,
    status: formStatusSchema,
});

const getAllForms = authorizedContractBase
    .input(z.object({
        projectId: ProjectIdSchema,
    }))
    .output(z.array(formSelectSchema));

const getOneForm = authorizedContractBase
    .errors({
        NOT_FOUND: {
            message: "Form not found",
        },
    })
    .input(z.object({
        projectId: ProjectIdSchema,
        id: FormIdSchema,
    }))
    .output(formSelectSchema);

const ensureDefaultForm = authorizedContractBase
    .errors({
        FAILED_TO_CREATE: {
            message: "Could not create default form",
        },
    })
    .input(z.object({
        projectId: ProjectIdSchema,
    }))
    .output(formSelectSchema);

const createForm = authorizedContractBase
    .errors({
        FAILED_TO_CREATE: {
            message: "Could not create form",
        },
    })
    .input(formUpsertInputSchema.omit({ id: true }))
    .output(formSelectSchema);

const updateForm = authorizedContractBase
    .errors({
        NOT_FOUND: {
            message: "Form not found",
        },
    })
    .input(formUpsertInputSchema.required({ id: true }))
    .output(formSelectSchema);

const deleteForm = authorizedContractBase
    .errors({
        NOT_FOUND: {
            message: "Form not found",
        },
    })
    .input(z.object({
        projectId: ProjectIdSchema,
        id: FormIdSchema,
    }))
    .output(z.object({
        success: z.boolean(),
    }));

const getFormSubmissions = authorizedContractBase
    .errors({
        NOT_FOUND: {
            message: "Form not found",
        },
    })
    .input(z.object({
        projectId: ProjectIdSchema,
        formId: FormIdSchema,
    }))
    .output(z.array(formSubmissionSchema));

export const formContract = {
    getAll: getAllForms,
    getOne: getOneForm,
    ensureDefault: ensureDefaultForm,
    create: createForm,
    update: updateForm,
    delete: deleteForm,
    getSubmissions: getFormSubmissions,
};
