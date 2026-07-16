import React from 'react';
import {
  SectionSurface,
  type SectionSpacingPreset,
  type SectionSurfaceBaseProps,
} from '../shared';

type ContactFormFieldType = 'text' | 'email' | 'phone' | 'textarea' | 'select' | 'checkbox';

export interface ContactFormFieldOption {
  id: string;
  label: string;
  value: string;
}

export interface ContactFormField {
  id: string;
  type: ContactFormFieldType;
  label: string;
  placeholder?: string;
  helpText?: string;
  required: boolean;
  options?: ContactFormFieldOption[];
}

export interface ContactFormSchema {
  version: 1;
  fields: ContactFormField[];
}

export interface ContactFormSettings {
  successMessage?: string;
  submitLabel?: string;
}

export interface ContactFormSectionProps {
  formId?: string;
  formSchema?: ContactFormSchema;
  formSettings?: ContactFormSettings;
  sectionSpacingTop: SectionSpacingPreset;
  sectionSpacingBottom: SectionSpacingPreset;
}

export interface ContactFormProps extends ContactFormSectionProps {
  contentSlot?: React.ReactNode;
}

const PREVIEW_FIELDS: ContactFormField[] = [
  {
    id: 'preview-name',
    type: 'text',
    label: 'Name',
    required: true,
  },
  {
    id: 'preview-email',
    type: 'email',
    label: 'Email',
    required: true,
  },
  {
    id: 'preview-message',
    type: 'textarea',
    label: 'Message',
    required: true,
  },
];

export const ContactForm: React.FC<ContactFormProps> = ({
  formId,
  formSchema,
  formSettings,
  sectionSpacingTop,
  sectionSpacingBottom,
  contentSlot,
}) => {
  const baseProps: SectionSurfaceBaseProps = {
    sectionSpacingTop,
    sectionSpacingBottom,
  };
  const fields = formSchema?.fields ?? (formId ? [] : PREVIEW_FIELDS);

  return (
    <SectionSurface
      {...baseProps}
      contentWidth="4xl"
      contentClassName="grid gap-10 md:grid-cols-[0.85fr_1.15fr] md:items-start"
    >
      <div className="flex flex-col gap-4">
        {contentSlot ?? (
          <>
            <p className="text-sm font-semibold text-theme-primary">Contact</p>
            <h2 className="text-4xl font-semibold tracking-tight text-theme-foreground">
              Get in touch
            </h2>
            <p className="text-lg text-theme-muted-foreground">
              Send a message and we will get back to you soon.
            </p>
          </>
        )}
      </div>

      <form
        data-sme-form
        data-form-id={formId}
        onSubmit={(event) => event.preventDefault()}
        className="space-y-4 rounded-2xl border border-theme-border bg-theme-card p-6 shadow-sm"
      >
        {fields.length === 0 ? (
          <p className="text-sm text-theme-muted-foreground">
            This form is not ready yet.
          </p>
        ) : fields.map((field) => (
          <FieldRenderer key={field.id} field={field} />
        ))}

        <div className="space-y-3 pt-2">
          <button
            type="submit"
            className="inline-flex min-h-11 items-center justify-center rounded-xl bg-theme-primary px-5 py-2.5 text-sm font-semibold text-theme-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {formSettings?.submitLabel || 'Send message'}
          </button>
          <p
            data-sme-form-message
            hidden
            className="text-sm text-theme-muted-foreground data-[status=success]:text-green-700 data-[status=error]:text-red-700"
          />
        </div>
      </form>
    </SectionSurface>
  );
};

function FieldRenderer({ field }: { field: ContactFormField }) {
  if (field.type === 'textarea') {
    return (
      <FieldShell field={field}>
        <textarea
          name={field.id}
          required={field.required}
          placeholder={field.placeholder}
          className="min-h-28 w-full rounded-xl border border-theme-border bg-theme-background px-3 py-2 text-sm text-theme-foreground outline-none focus:ring-2 focus:ring-theme-primary/30"
        />
      </FieldShell>
    );
  }

  if (field.type === 'select') {
    return (
      <FieldShell field={field}>
        <select
          name={field.id}
          required={field.required}
          className="min-h-11 w-full rounded-xl border border-theme-border bg-theme-background px-3 py-2 text-sm text-theme-foreground outline-none focus:ring-2 focus:ring-theme-primary/30"
        >
          <option value="">Choose one</option>
          {(field.options ?? []).map((option) => (
            <option key={option.id} value={option.value}>{option.label}</option>
          ))}
        </select>
      </FieldShell>
    );
  }

  if (field.type === 'checkbox') {
    return (
      <label className="flex items-start gap-3 text-sm text-theme-foreground">
        <input
          name={field.id}
          type="checkbox"
          required={field.required}
          className="mt-1 h-4 w-4 rounded border-theme-border text-theme-primary"
        />
        <span>
          {field.label}
          {field.required && <span aria-hidden="true"> *</span>}
          {field.helpText && (
            <span className="mt-1 block text-xs text-theme-muted-foreground">
              {field.helpText}
            </span>
          )}
        </span>
      </label>
    );
  }

  return (
    <FieldShell field={field}>
      <input
        name={field.id}
        type={field.type === 'phone' ? 'tel' : field.type}
        required={field.required}
        placeholder={field.placeholder}
        className="min-h-11 w-full rounded-xl border border-theme-border bg-theme-background px-3 py-2 text-sm text-theme-foreground outline-none focus:ring-2 focus:ring-theme-primary/30"
      />
    </FieldShell>
  );
}

function FieldShell({
  field,
  children,
}: {
  field: ContactFormField;
  children: React.ReactNode;
}) {
  return (
    <label className="block space-y-2">
      <span className="text-sm font-medium text-theme-foreground">
        {field.label}
        {field.required && <span aria-hidden="true"> *</span>}
      </span>
      {children}
      {field.helpText && (
        <span className="block text-xs text-theme-muted-foreground">
          {field.helpText}
        </span>
      )}
    </label>
  );
}

export default ContactForm;
