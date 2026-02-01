import z from "zod";
import { oc } from "@orpc/contract";
import { authorizedContractBase } from "./base";
import {
  FormIdSchema,
  FormFieldIdSchema,
  SubmissionIdSchema,
  ProjectIdSchema,
} from "@sme-suite/domain";
import {
  formFieldTypeSchema,
  formSettingsSchema,
  fieldConfigSchema,
  fieldConditionsSchema,
  submissionStatusSchema,
  processingLogEntrySchema,
} from "@sme-suite/db/schema/form-types";

// =============================================================================
// FORM SCHEMAS
// =============================================================================

/**
 * Form field output schema (from database).
 */
export const formFieldSelectSchema = z.object({
  id: FormFieldIdSchema,
  formId: FormIdSchema,
  fieldType: formFieldTypeSchema,
  label: z.string(),
  name: z.string(),
  placeholder: z.string().nullable(),
  helpText: z.string().nullable(),
  order: z.number(),
  config: fieldConfigSchema.nullable(),
  required: z.boolean().nullable(),
  conditions: fieldConditionsSchema.nullable(),
  createdAt: z.date(),
});

/**
 * Form output schema (from database).
 */
export const formSelectSchema = z.object({
  id: FormIdSchema,
  projectId: ProjectIdSchema,
  name: z.string(),
  description: z.string().nullable(),
  submitLabel: z.string().nullable(),
  successMessage: z.string().nullable(),
  successRedirectUrl: z.string().nullable(),
  settings: formSettingsSchema.nullable(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

/**
 * Form with fields output schema.
 */
export const formWithFieldsSchema = formSelectSchema.extend({
  fields: z.array(formFieldSelectSchema),
});

/**
 * Form submission output schema.
 */
export const formSubmissionSelectSchema = z.object({
  id: SubmissionIdSchema,
  formId: FormIdSchema,
  data: z.record(z.string(), z.unknown()),
  ipAddress: z.string().nullable(),
  userAgent: z.string().nullable(),
  pageUrl: z.string().nullable(),
  status: submissionStatusSchema.nullable(),
  processingLog: z.array(processingLogEntrySchema).nullable(),
  createdAt: z.date(),
});

// =============================================================================
// FORM INPUT SCHEMAS
// =============================================================================

/**
 * Create form input.
 */
const formCreateSchema = z.object({
  projectId: ProjectIdSchema,
  name: z.string().min(1, "Form name is required"),
  description: z.string().optional(),
  submitLabel: z.string().optional(),
  successMessage: z.string().optional(),
  successRedirectUrl: z.string().url().optional(),
  settings: formSettingsSchema.optional(),
});

/**
 * Update form input.
 */
const formUpdateSchema = z.object({
  id: FormIdSchema,
  name: z.string().min(1).optional(),
  description: z.string().optional(),
  submitLabel: z.string().optional(),
  successMessage: z.string().optional(),
  successRedirectUrl: z.string().url().nullable().optional(),
  settings: formSettingsSchema.optional(),
});

/**
 * Create form field input.
 */
const formFieldCreateSchema = z.object({
  formId: FormIdSchema,
  fieldType: formFieldTypeSchema,
  label: z.string().min(1, "Field label is required"),
  placeholder: z.string().optional(),
  helpText: z.string().optional(),
  required: z.boolean().optional(),
  config: fieldConfigSchema.optional(),
});

/**
 * Update form field input.
 */
const formFieldUpdateSchema = z.object({
  id: FormFieldIdSchema,
  label: z.string().min(1).optional(),
  placeholder: z.string().nullable().optional(),
  helpText: z.string().nullable().optional(),
  required: z.boolean().optional(),
  config: fieldConfigSchema.optional(),
  conditions: fieldConditionsSchema.nullable().optional(),
});

/**
 * Reorder fields input.
 */
const reorderFieldsSchema = z.object({
  formId: FormIdSchema,
  fieldOrder: z.array(FormFieldIdSchema),
});

/**
 * Submit form input (public, no auth).
 */
const formSubmitSchema = z.object({
  formId: FormIdSchema,
  data: z.record(z.string(), z.unknown()),
  honeypot: z.string().optional(), // Should be empty if not a bot
  pageUrl: z.string().optional(),
});

/**
 * Get submissions input.
 */
const getSubmissionsSchema = z.object({
  formId: FormIdSchema,
  page: z.number().min(1).default(1),
  limit: z.number().min(1).max(100).default(50),
  status: submissionStatusSchema.optional(),
});

/**
 * Submissions list output with pagination.
 */
const submissionsListSchema = z.object({
  submissions: z.array(formSubmissionSelectSchema),
  total: z.number(),
  page: z.number(),
  limit: z.number(),
  totalPages: z.number(),
});

// =============================================================================
// FORM CONTRACT
// =============================================================================

// --- Form CRUD ---

const createForm = authorizedContractBase
  .errors({
    FAILED_TO_CREATE: { message: "Could not create form" },
  })
  .input(formCreateSchema)
  .output(formSelectSchema);

const getForm = authorizedContractBase
  .errors({
    NOT_FOUND: { message: "Form not found" },
  })
  .input(z.object({ id: FormIdSchema }))
  .output(formWithFieldsSchema);

const getFormsByProject = authorizedContractBase
  .input(z.object({ projectId: ProjectIdSchema }))
  .output(z.array(formSelectSchema));

const updateForm = authorizedContractBase
  .errors({
    NOT_FOUND: { message: "Form not found" },
    FAILED_TO_UPDATE: { message: "Failed to update form" },
  })
  .input(formUpdateSchema)
  .output(formSelectSchema);

const deleteForm = authorizedContractBase
  .errors({
    NOT_FOUND: { message: "Form not found" },
    FAILED_TO_DELETE: { message: "Failed to delete form" },
  })
  .input(z.object({ id: FormIdSchema }))
  .output(z.object({ success: z.boolean() }));

// --- Field CRUD ---

const addField = authorizedContractBase
  .errors({
    FORM_NOT_FOUND: { message: "Form not found" },
    FAILED_TO_CREATE: { message: "Could not create field" },
  })
  .input(formFieldCreateSchema)
  .output(formFieldSelectSchema);

const updateField = authorizedContractBase
  .errors({
    NOT_FOUND: { message: "Field not found" },
    FAILED_TO_UPDATE: { message: "Failed to update field" },
  })
  .input(formFieldUpdateSchema)
  .output(formFieldSelectSchema);

const removeField = authorizedContractBase
  .errors({
    NOT_FOUND: { message: "Field not found" },
    FAILED_TO_DELETE: { message: "Failed to delete field" },
  })
  .input(z.object({ id: FormFieldIdSchema }))
  .output(z.object({ success: z.boolean() }));

const reorderFields = authorizedContractBase
  .errors({
    FORM_NOT_FOUND: { message: "Form not found" },
    FAILED_TO_REORDER: { message: "Failed to reorder fields" },
  })
  .input(reorderFieldsSchema)
  .output(z.object({ success: z.boolean() }));

// --- Form Submission (Public) ---

const publicContractBase = oc.errors({
  FORM_NOT_FOUND: { message: "Form not found" },
  VALIDATION_ERROR: { message: "Invalid form data" },
  SPAM_DETECTED: { message: "Submission rejected" },
  RATE_LIMITED: { message: "Too many submissions, please try again later" },
});

const submitForm = publicContractBase
  .input(formSubmitSchema)
  .output(
    z.object({
      success: z.boolean(),
      message: z.string(),
      submissionId: SubmissionIdSchema.optional(),
    })
  );

// --- Submissions Management ---

const getSubmissions = authorizedContractBase
  .errors({
    FORM_NOT_FOUND: { message: "Form not found" },
  })
  .input(getSubmissionsSchema)
  .output(submissionsListSchema);

const getSubmission = authorizedContractBase
  .errors({
    NOT_FOUND: { message: "Submission not found" },
  })
  .input(z.object({ id: SubmissionIdSchema }))
  .output(formSubmissionSelectSchema);

const deleteSubmission = authorizedContractBase
  .errors({
    NOT_FOUND: { message: "Submission not found" },
    FAILED_TO_DELETE: { message: "Failed to delete submission" },
  })
  .input(z.object({ id: SubmissionIdSchema }))
  .output(z.object({ success: z.boolean() }));

const exportSubmissions = authorizedContractBase
  .errors({
    FORM_NOT_FOUND: { message: "Form not found" },
  })
  .input(
    z.object({
      formId: FormIdSchema,
      format: z.enum(["csv", "json"]),
    })
  )
  .output(
    z.object({
      data: z.string(), // CSV or JSON string
      filename: z.string(),
      contentType: z.string(),
    })
  );

// =============================================================================
// EXPORT CONTRACT
// =============================================================================

export const formContract = {
  // Form CRUD
  create: createForm,
  getOne: getForm,
  getByProject: getFormsByProject,
  update: updateForm,
  delete: deleteForm,

  // Field CRUD
  addField,
  updateField,
  removeField,
  reorderFields,

  // Public submission
  submit: submitForm,

  // Submissions management
  getSubmissions,
  getSubmission,
  deleteSubmission,
  exportSubmissions,
};
