import { db } from "@sme-suite/db";
import { eq, desc, and, count } from "drizzle-orm";
import { form, formField, formSubmission } from "@sme-suite/db/schema/form";
import { labelToSlug } from "@sme-suite/db/schema/form-types";
import { protectedProcedure, publicProcedure } from "./auth";

// =============================================================================
// FORM CRUD
// =============================================================================

/**
 * Create a new form for a project.
 */
export const createForm = protectedProcedure.form.create.handler(
  async ({ input, errors }) => {
    const [newForm] = await db
      .insert(form)
      .values({
        projectId: input.projectId,
        name: input.name,
        description: input.description,
        submitLabel: input.submitLabel ?? "Submit",
        successMessage:
          input.successMessage ??
          "Thank you! Your form has been submitted.",
        successRedirectUrl: input.successRedirectUrl,
        settings: input.settings,
      })
      .returning();

    if (!newForm) {
      throw errors.FAILED_TO_CREATE;
    }

    return newForm;
  }
);

/**
 * Get a form with all its fields.
 */
export const getForm = protectedProcedure.form.getOne.handler(
  async ({ input, errors }) => {
    const formData = await db.query.form.findFirst({
      where: eq(form.id, input.id),
      with: {
        fields: {
          orderBy: [formField.order],
        },
      },
    });

    if (!formData) {
      throw errors.NOT_FOUND;
    }

    return formData;
  }
);

/**
 * Get all forms for a project.
 */
export const getFormsByProject = protectedProcedure.form.getByProject.handler(
  async ({ input }) => {
    const forms = await db
      .select()
      .from(form)
      .where(eq(form.projectId, input.projectId))
      .orderBy(desc(form.createdAt));

    return forms;
  }
);

/**
 * Update a form.
 */
export const updateForm = protectedProcedure.form.update.handler(
  async ({ input, errors }) => {
    const existingForm = await db.query.form.findFirst({
      where: eq(form.id, input.id),
    });

    if (!existingForm) {
      throw errors.NOT_FOUND;
    }

    const [updatedForm] = await db
      .update(form)
      .set({
        name: input.name ?? existingForm.name,
        description: input.description ?? existingForm.description,
        submitLabel: input.submitLabel ?? existingForm.submitLabel,
        successMessage: input.successMessage ?? existingForm.successMessage,
        successRedirectUrl:
          input.successRedirectUrl !== undefined
            ? input.successRedirectUrl
            : existingForm.successRedirectUrl,
        settings: input.settings ?? existingForm.settings,
        updatedAt: new Date(),
      })
      .where(eq(form.id, input.id))
      .returning();

    if (!updatedForm) {
      throw errors.FAILED_TO_UPDATE;
    }

    return updatedForm;
  }
);

/**
 * Delete a form and all its fields/submissions.
 */
export const deleteForm = protectedProcedure.form.delete.handler(
  async ({ input, errors }) => {
    const existingForm = await db.query.form.findFirst({
      where: eq(form.id, input.id),
    });

    if (!existingForm) {
      throw errors.NOT_FOUND;
    }

    await db.delete(form).where(eq(form.id, input.id));

    return { success: true };
  }
);

// =============================================================================
// FIELD CRUD
// =============================================================================

/**
 * Add a field to a form.
 */
export const addField = protectedProcedure.form.addField.handler(
  async ({ input, errors }) => {
    // Verify form exists
    const existingForm = await db.query.form.findFirst({
      where: eq(form.id, input.formId),
    });

    if (!existingForm) {
      throw errors.FORM_NOT_FOUND;
    }

    // Get the highest order value
    const existingFields = await db
      .select({ order: formField.order })
      .from(formField)
      .where(eq(formField.formId, input.formId))
      .orderBy(desc(formField.order))
      .limit(1);

    const nextOrder = (existingFields[0]?.order ?? -1) + 1;

    // Generate slug from label
    const fieldName = labelToSlug(input.label);

    const [newField] = await db
      .insert(formField)
      .values({
        formId: input.formId,
        fieldType: input.fieldType,
        label: input.label,
        name: fieldName,
        placeholder: input.placeholder,
        helpText: input.helpText,
        required: input.required ?? false,
        config: input.config,
        order: nextOrder,
      })
      .returning();

    if (!newField) {
      throw errors.FAILED_TO_CREATE;
    }

    return newField;
  }
);

/**
 * Update a field.
 */
export const updateField = protectedProcedure.form.updateField.handler(
  async ({ input, errors }) => {
    const existingField = await db.query.formField.findFirst({
      where: eq(formField.id, input.id),
    });

    if (!existingField) {
      throw errors.NOT_FOUND;
    }

    // Regenerate slug if label changed
    const newName =
      input.label !== undefined ? labelToSlug(input.label) : existingField.name;

    const [updatedField] = await db
      .update(formField)
      .set({
        label: input.label ?? existingField.label,
        name: newName,
        placeholder:
          input.placeholder !== undefined
            ? input.placeholder
            : existingField.placeholder,
        helpText:
          input.helpText !== undefined ? input.helpText : existingField.helpText,
        required: input.required ?? existingField.required,
        config: input.config ?? existingField.config,
        conditions:
          input.conditions !== undefined
            ? input.conditions
            : existingField.conditions,
      })
      .where(eq(formField.id, input.id))
      .returning();

    if (!updatedField) {
      throw errors.FAILED_TO_UPDATE;
    }

    return updatedField;
  }
);

/**
 * Remove a field from a form.
 */
export const removeField = protectedProcedure.form.removeField.handler(
  async ({ input, errors }) => {
    const existingField = await db.query.formField.findFirst({
      where: eq(formField.id, input.id),
    });

    if (!existingField) {
      throw errors.NOT_FOUND;
    }

    await db.delete(formField).where(eq(formField.id, input.id));

    return { success: true };
  }
);

/**
 * Reorder fields in a form.
 */
export const reorderFields = protectedProcedure.form.reorderFields.handler(
  async ({ input, errors }) => {
    // Verify form exists
    const existingForm = await db.query.form.findFirst({
      where: eq(form.id, input.formId),
    });

    if (!existingForm) {
      throw errors.FORM_NOT_FOUND;
    }

    // Update order for each field
    await Promise.all(
      input.fieldOrder.map((fieldId, index) =>
        db
          .update(formField)
          .set({ order: index })
          .where(
            and(eq(formField.id, fieldId), eq(formField.formId, input.formId))
          )
      )
    );

    return { success: true };
  }
);

// =============================================================================
// FORM SUBMISSION (PUBLIC)
// =============================================================================

/**
 * Submit a form (public endpoint, no auth required).
 */
export const submitForm = publicProcedure.form.submit.handler(
  async ({ input, errors }) => {
    // Get the form with fields
    const formData = await db.query.form.findFirst({
      where: eq(form.id, input.formId),
      with: {
        fields: {
          orderBy: [formField.order],
        },
      },
    });

    if (!formData) {
      throw errors.FORM_NOT_FOUND;
    }

    // Honeypot check - if filled, it's a bot
    if (input.honeypot && input.honeypot.length > 0) {
      // Silently accept but don't store (bot thinks it worked)
      return {
        success: true,
        message: formData.successMessage ?? "Thank you for your submission!",
      };
    }

    // TODO: Rate limiting check

    // Validate required fields
    for (const field of formData.fields) {
      if (field.required) {
        const value = input.data[field.name];
        if (value === undefined || value === null || value === "") {
          throw errors.VALIDATION_ERROR;
        }
      }
    }

    // Store submission
    const [submission] = await db
      .insert(formSubmission)
      .values({
        formId: input.formId,
        data: input.data,
        pageUrl: input.pageUrl,
        status: "received",
        // Note: IP and User-Agent should be extracted from request context
        // ipAddress: context.request.headers.get('x-forwarded-for') ?? '',
        // userAgent: context.request.headers.get('user-agent') ?? '',
      })
      .returning();

    // TODO: Trigger email notification handler
    // TODO: Trigger webhook handlers

    return {
      success: true,
      message: formData.successMessage ?? "Thank you for your submission!",
      submissionId: submission?.id,
    };
  }
);

// =============================================================================
// SUBMISSIONS MANAGEMENT
// =============================================================================

/**
 * Get paginated submissions for a form.
 */
export const getSubmissions = protectedProcedure.form.getSubmissions.handler(
  async ({ input, errors }) => {
    // Verify form exists
    const existingForm = await db.query.form.findFirst({
      where: eq(form.id, input.formId),
    });

    if (!existingForm) {
      throw errors.FORM_NOT_FOUND;
    }

    const offset = (input.page - 1) * input.limit;

    // Get submissions
    const submissions = await db
      .select()
      .from(formSubmission)
      .where(
        input.status
          ? and(
              eq(formSubmission.formId, input.formId),
              eq(formSubmission.status, input.status)
            )
          : eq(formSubmission.formId, input.formId)
      )
      .orderBy(desc(formSubmission.createdAt))
      .limit(input.limit)
      .offset(offset);

    // Get total count
    const [countResult] = await db
      .select({ value: count() })
      .from(formSubmission)
      .where(
        input.status
          ? and(
              eq(formSubmission.formId, input.formId),
              eq(formSubmission.status, input.status)
            )
          : eq(formSubmission.formId, input.formId)
      );

    const total = countResult?.value ?? 0;

    return {
      submissions,
      total,
      page: input.page,
      limit: input.limit,
      totalPages: Math.ceil(total / input.limit),
    };
  }
);

/**
 * Get a single submission.
 */
export const getSubmission = protectedProcedure.form.getSubmission.handler(
  async ({ input, errors }) => {
    const submission = await db.query.formSubmission.findFirst({
      where: eq(formSubmission.id, input.id),
    });

    if (!submission) {
      throw errors.NOT_FOUND;
    }

    return submission;
  }
);

/**
 * Delete a submission.
 */
export const deleteSubmission = protectedProcedure.form.deleteSubmission.handler(
  async ({ input, errors }) => {
    const existing = await db.query.formSubmission.findFirst({
      where: eq(formSubmission.id, input.id),
    });

    if (!existing) {
      throw errors.NOT_FOUND;
    }

    await db.delete(formSubmission).where(eq(formSubmission.id, input.id));

    return { success: true };
  }
);

/**
 * Export submissions as CSV or JSON.
 */
export const exportSubmissions = protectedProcedure.form.exportSubmissions.handler(
  async ({ input, errors }) => {
    // Get form with fields for column headers
    const formData = await db.query.form.findFirst({
      where: eq(form.id, input.formId),
      with: {
        fields: {
          orderBy: [formField.order],
        },
      },
    });

    if (!formData) {
      throw errors.FORM_NOT_FOUND;
    }

    // Get all submissions
    const submissions = await db
      .select()
      .from(formSubmission)
      .where(eq(formSubmission.formId, input.formId))
      .orderBy(desc(formSubmission.createdAt));

    const timestamp = new Date().toISOString().split("T")[0];
    const baseFilename = `${formData.name.toLowerCase().replace(/\s+/g, "-")}-submissions-${timestamp}`;

    if (input.format === "json") {
      return {
        data: JSON.stringify(
          submissions.map((s) => ({
            id: s.id,
            data: s.data,
            submittedAt: s.createdAt,
            status: s.status,
          })),
          null,
          2
        ),
        filename: `${baseFilename}.json`,
        contentType: "application/json",
      };
    }

    // CSV format
    const fieldNames = formData.fields.map((f) => f.name);
    const headers = [
      "Submission ID",
      "Submitted At",
      "Status",
      ...formData.fields.map((f) => f.label),
    ];

    const rows = submissions.map((s) => {
      const dataValues = fieldNames.map((name) => {
        const value = (s.data as Record<string, unknown>)[name];
        if (value === undefined || value === null) return "";
        if (typeof value === "string") return `"${value.replace(/"/g, '""')}"`;
        return String(value);
      });

      return [
        s.id,
        s.createdAt?.toISOString() ?? "",
        s.status ?? "",
        ...dataValues,
      ].join(",");
    });

    const csv = [headers.join(","), ...rows].join("\n");

    return {
      data: csv,
      filename: `${baseFilename}.csv`,
      contentType: "text/csv",
    };
  }
);
