import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React from 'react';
import { SectionSurface, } from '../shared';
const PREVIEW_FIELDS = [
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
export const ContactForm = ({ formId, formSchema, formSettings, sectionSpacingTop, sectionSpacingBottom, contentSlot, }) => {
    const baseProps = {
        sectionSpacingTop,
        sectionSpacingBottom,
    };
    const fields = formSchema?.fields ?? (formId ? [] : PREVIEW_FIELDS);
    return (_jsxs(SectionSurface, { ...baseProps, contentWidth: "4xl", contentClassName: "grid gap-10 md:grid-cols-[0.85fr_1.15fr] md:items-start", children: [_jsx("div", { className: "flex flex-col gap-4", children: contentSlot ?? (_jsxs(_Fragment, { children: [_jsx("p", { className: "text-sm font-semibold text-theme-primary", children: "Contact" }), _jsx("h2", { className: "text-4xl font-semibold tracking-tight text-theme-foreground", children: "Get in touch" }), _jsx("p", { className: "text-lg text-theme-muted-foreground", children: "Send a message and we will get back to you soon." })] })) }), _jsxs("form", { "data-sme-form": true, "data-form-id": formId, onSubmit: (event) => event.preventDefault(), className: "space-y-4 rounded-2xl border border-theme-border bg-theme-card p-6 shadow-sm", children: [fields.length === 0 ? (_jsx("p", { className: "text-sm text-theme-muted-foreground", children: "This form is not ready yet." })) : fields.map((field) => (_jsx(FieldRenderer, { field: field }, field.id))), _jsxs("div", { className: "space-y-3 pt-2", children: [_jsx("button", { type: "submit", className: "inline-flex min-h-11 items-center justify-center rounded-xl bg-theme-primary px-5 py-2.5 text-sm font-semibold text-theme-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60", children: formSettings?.submitLabel || 'Send message' }), _jsx("p", { "data-sme-form-message": true, hidden: true, className: "text-sm text-theme-muted-foreground data-[status=success]:text-green-700 data-[status=error]:text-red-700" })] })] })] }));
};
function FieldRenderer({ field }) {
    if (field.type === 'textarea') {
        return (_jsx(FieldShell, { field: field, children: _jsx("textarea", { name: field.id, required: field.required, placeholder: field.placeholder, className: "min-h-28 w-full rounded-xl border border-theme-border bg-theme-background px-3 py-2 text-sm text-theme-foreground outline-none focus:ring-2 focus:ring-theme-primary/30" }) }));
    }
    if (field.type === 'select') {
        return (_jsx(FieldShell, { field: field, children: _jsxs("select", { name: field.id, required: field.required, className: "min-h-11 w-full rounded-xl border border-theme-border bg-theme-background px-3 py-2 text-sm text-theme-foreground outline-none focus:ring-2 focus:ring-theme-primary/30", children: [_jsx("option", { value: "", children: "Choose one" }), (field.options ?? []).map((option) => (_jsx("option", { value: option.value, children: option.label }, option.id)))] }) }));
    }
    if (field.type === 'checkbox') {
        return (_jsxs("label", { className: "flex items-start gap-3 text-sm text-theme-foreground", children: [_jsx("input", { name: field.id, type: "checkbox", required: field.required, className: "mt-1 h-4 w-4 rounded border-theme-border text-theme-primary" }), _jsxs("span", { children: [field.label, field.required && _jsx("span", { "aria-hidden": "true", children: " *" }), field.helpText && (_jsx("span", { className: "mt-1 block text-xs text-theme-muted-foreground", children: field.helpText }))] })] }));
    }
    return (_jsx(FieldShell, { field: field, children: _jsx("input", { name: field.id, type: field.type === 'phone' ? 'tel' : field.type, required: field.required, placeholder: field.placeholder, className: "min-h-11 w-full rounded-xl border border-theme-border bg-theme-background px-3 py-2 text-sm text-theme-foreground outline-none focus:ring-2 focus:ring-theme-primary/30" }) }));
}
function FieldShell({ field, children, }) {
    return (_jsxs("label", { className: "block space-y-2", children: [_jsxs("span", { className: "text-sm font-medium text-theme-foreground", children: [field.label, field.required && _jsx("span", { "aria-hidden": "true", children: " *" })] }), children, field.helpText && (_jsx("span", { className: "block text-xs text-theme-muted-foreground", children: field.helpText }))] }));
}
export default ContactForm;
