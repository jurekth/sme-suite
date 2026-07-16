import { randomUUID } from "node:crypto";
import { db } from "@sme-suite/db";
import { form, formSubmission, project, type FormField, type FormSchema, type FormSettings } from "@sme-suite/db/schema/index";
import type { FormId } from "@sme-suite/domain";
import { and, desc, eq } from "drizzle-orm";

import { assertOwnedProject, protectedProcedure } from "./auth";

const DEFAULT_SETTINGS: FormSettings = {
    successMessage: "Thanks, your message was sent.",
    submitLabel: "Send message",
};

export function createDefaultContactFormSchema(): FormSchema {
    return {
        version: 1,
        fields: [
            {
                id: randomUUID(),
                type: "text",
                label: "Name",
                required: true,
            },
            {
                id: randomUUID(),
                type: "email",
                label: "Email",
                required: true,
            },
            {
                id: randomUUID(),
                type: "phone",
                label: "Phone",
                required: false,
            },
            {
                id: randomUUID(),
                type: "textarea",
                label: "Message",
                required: true,
            },
            {
                id: randomUUID(),
                type: "checkbox",
                label: "I agree to be contacted",
                required: true,
            },
        ],
    };
}

function normalizeString(value: unknown) {
    return typeof value === "string" ? value.trim() : "";
}

function normalizeFieldValue(field: FormField, value: unknown): unknown {
    if (field.type === "checkbox") {
        return value === true;
    }

    return normalizeString(value);
}

export function validateSubmissionValues(schema: FormSchema, values: Record<string, unknown>) {
    const normalized: Record<string, unknown> = {};
    const errors: Record<string, string> = {};

    for (const field of schema.fields) {
        const value = normalizeFieldValue(field, values[field.id]);
        normalized[field.id] = value;

        if (field.required) {
            if (field.type === "checkbox" && value !== true) {
                errors[field.id] = "Required";
                continue;
            }

            if (field.type !== "checkbox" && typeof value === "string" && value.length === 0) {
                errors[field.id] = "Required";
                continue;
            }
        }

        if (field.type === "email" && typeof value === "string" && value.length > 0) {
            const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
            if (!isEmail) {
                errors[field.id] = "Enter a valid email address";
            }
        }

        if (field.type === "select" && typeof value === "string" && value.length > 0) {
            const allowedValues = new Set((field.options ?? []).map((option: { value: string }) => option.value));
            if (allowedValues.size > 0 && !allowedValues.has(value)) {
                errors[field.id] = "Choose one of the available options";
            }
        }
    }

    return {
        values: normalized,
        errors,
        ok: Object.keys(errors).length === 0,
    };
}

export async function findActivePublicForm(formId: FormId) {
    const foundForm = await db
        .select({ form, project })
        .from(form)
        .innerJoin(project, eq(form.projectId, project.id))
        .where(
            and(
                eq(form.id, formId),
                eq(form.status, "active"),
            ),
        )
        .limit(1);

    return foundForm[0] ?? null;
}

export async function createPublicFormSubmission(input: {
    formId: FormId;
    values: Record<string, unknown>;
    pageUrl?: string;
}) {
    const row = await findActivePublicForm(input.formId);
    if (!row) {
        return {
            status: "not_found" as const,
        };
    }

    const validation = validateSubmissionValues(row.form.schema, input.values);
    if (!validation.ok) {
        return {
            status: "invalid" as const,
            errors: validation.errors,
        };
    }

    await db.insert(formSubmission).values({
        formId: row.form.id,
        values: validation.values,
        pageUrl: input.pageUrl,
    });

    return {
        status: "created" as const,
        message: row.form.settings.successMessage || DEFAULT_SETTINGS.successMessage,
    };
}

export const getAllForms = protectedProcedure.form.getAll.handler(async ({ input, context, errors }) => {
    const ownedProject = await assertOwnedProject(
        input.projectId,
        context.session.user.id,
        () => errors.FORBIDDEN(),
    );

    return await db
        .select()
        .from(form)
        .where(eq(form.projectId, ownedProject.id))
        .orderBy(desc(form.updatedAt), desc(form.createdAt));
});

export const getOneForm = protectedProcedure.form.getOne.handler(async ({ input, context, errors }) => {
    const ownedProject = await assertOwnedProject(
        input.projectId,
        context.session.user.id,
        () => errors.FORBIDDEN(),
    );

    const foundForm = await db.query.form.findFirst({
        where: and(
            eq(form.id, input.id),
            eq(form.projectId, ownedProject.id),
        ),
    });

    if (!foundForm) {
        throw errors.NOT_FOUND();
    }

    return foundForm;
});

export const ensureDefaultForm = protectedProcedure.form.ensureDefault.handler(async ({ input, context, errors }) => {
    const ownedProject = await assertOwnedProject(
        input.projectId,
        context.session.user.id,
        () => errors.FORBIDDEN(),
    );

    const existingForm = await db.query.form.findFirst({
        where: and(
            eq(form.projectId, ownedProject.id),
            eq(form.status, "active"),
        ),
        orderBy: (form, { asc }) => [asc(form.createdAt)],
    });

    if (existingForm) {
        return existingForm;
    }

    const created = await db.insert(form).values({
        projectId: ownedProject.id,
        name: "Contact form",
        schema: createDefaultContactFormSchema(),
        settings: DEFAULT_SETTINGS,
    }).returning();

    if (!created[0]) {
        throw errors.FAILED_TO_CREATE();
    }

    return created[0];
});

export const createForm = protectedProcedure.form.create.handler(async ({ input, context, errors }) => {
    const ownedProject = await assertOwnedProject(
        input.projectId,
        context.session.user.id,
        () => errors.FORBIDDEN(),
    );

    const created = await db.insert(form).values({
        projectId: ownedProject.id,
        name: input.name,
        schema: input.schema,
        settings: input.settings,
        status: input.status,
    }).returning();

    if (!created[0]) {
        throw errors.FAILED_TO_CREATE();
    }

    return created[0];
});

export const updateForm = protectedProcedure.form.update.handler(async ({ input, context, errors }) => {
    const ownedProject = await assertOwnedProject(
        input.projectId,
        context.session.user.id,
        () => errors.FORBIDDEN(),
    );

    const updated = await db.update(form)
        .set({
            name: input.name,
            schema: input.schema,
            settings: input.settings,
            status: input.status,
            updatedAt: new Date(),
        })
        .where(
            and(
                eq(form.id, input.id),
                eq(form.projectId, ownedProject.id),
            ),
        )
        .returning();

    if (!updated[0]) {
        throw errors.NOT_FOUND();
    }

    return updated[0];
});

export const deleteForm = protectedProcedure.form.delete.handler(async ({ input, context, errors }) => {
    const ownedProject = await assertOwnedProject(
        input.projectId,
        context.session.user.id,
        () => errors.FORBIDDEN(),
    );

    const deleted = await db.delete(form)
        .where(
            and(
                eq(form.id, input.id),
                eq(form.projectId, ownedProject.id),
            ),
        )
        .returning();

    if (!deleted[0]) {
        throw errors.NOT_FOUND();
    }

    return { success: true };
});

export const getFormSubmissions = protectedProcedure.form.getSubmissions.handler(async ({ input, context, errors }) => {
    const ownedProject = await assertOwnedProject(
        input.projectId,
        context.session.user.id,
        () => errors.FORBIDDEN(),
    );

    const foundForm = await db.query.form.findFirst({
        where: and(
            eq(form.id, input.formId),
            eq(form.projectId, ownedProject.id),
        ),
    });

    if (!foundForm) {
        throw errors.NOT_FOUND();
    }

    return await db
        .select()
        .from(formSubmission)
        .where(eq(formSubmission.formId, foundForm.id))
        .orderBy(desc(formSubmission.submittedAt));
});

export const formRouter = {
    getAll: getAllForms,
    getOne: getOneForm,
    ensureDefault: ensureDefaultForm,
    create: createForm,
    update: updateForm,
    delete: deleteForm,
    getSubmissions: getFormSubmissions,
};
