import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React from 'react';
import { cn } from '../../utils/cn';
import { normalizeTestimonialsAtomProps, } from './testimonials-content';
import { renderRepeatableField } from '../../atoms/repeatable';
const GRID_CLASSES = {
    '1': 'grid-cols-1',
    '2': 'grid-cols-1 md:grid-cols-2',
    '3': 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
    '4': 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-4',
};
const GAP_CLASSES = {
    sm: 'gap-4',
    md: 'gap-6',
    lg: 'gap-8',
};
const ALIGN_CLASSES = {
    left: 'items-start text-left',
    center: 'items-center text-center',
};
const BYLINE_CLASSES = {
    left: 'items-center',
    center: 'items-center justify-center text-center',
};
const TESTIMONIAL_CLASSES = {
    card: 'bg-theme-background shadow-sm ring-1 ring-theme-foreground/10',
    soft: 'bg-theme-muted shadow-sm ring-1 ring-theme-border',
    minimal: 'bg-transparent shadow-none ring-1 ring-theme-border',
};
export const TestimonialsList = ({ items, fields, columns = '3', gap = 'md', align = 'left', variant = 'card', className, selectedField, onFieldSelect, renderField, }) => {
    const normalized = normalizeTestimonialsAtomProps({
        items,
        fields,
        columns,
        gap,
        align,
        variant,
        className,
    });
    if (normalized.items.length === 0) {
        return null;
    }
    return (_jsx("div", { className: cn('grid w-full', GRID_CLASSES[columns], GAP_CLASSES[gap], className), "data-columns": columns, "data-variant": variant, children: normalized.items.map((item) => {
            const quoteField = normalized.fields.quote;
            const avatarField = normalized.fields.avatar;
            const authorField = normalized.fields.author;
            const roleField = normalized.fields.role;
            const quoteNode = quoteField.enabled
                ? renderRepeatableField({
                    item,
                    fieldId: 'quote',
                    field: quoteField,
                    value: item.values.quote,
                    selectedField,
                    onFieldSelect,
                    renderField,
                    textFallbackAlign: align,
                })
                : null;
            const avatarNode = avatarField.enabled
                ? renderRepeatableField({
                    item,
                    fieldId: 'avatar',
                    field: avatarField,
                    value: item.values.avatar,
                    selectedField,
                    onFieldSelect,
                    renderField,
                })
                : null;
            const authorNode = authorField.enabled
                ? renderRepeatableField({
                    item,
                    fieldId: 'author',
                    field: authorField,
                    value: item.values.author,
                    selectedField,
                    onFieldSelect,
                    renderField,
                    textFallbackAlign: align,
                })
                : null;
            const roleNode = roleField.enabled
                ? renderRepeatableField({
                    item,
                    fieldId: 'role',
                    field: roleField,
                    value: item.values.role,
                    selectedField,
                    onFieldSelect,
                    renderField,
                    textFallbackAlign: align,
                })
                : null;
            return (_jsxs("article", { className: cn('flex h-full flex-col rounded-3xl p-8', ALIGN_CLASSES[align], TESTIMONIAL_CLASSES[variant]), children: [_jsx("div", { className: "flex-1", children: quoteNode }), _jsxs("div", { className: cn('mt-8 flex gap-4 border-t border-theme-border pt-5', BYLINE_CLASSES[align]), children: [avatarNode, _jsxs("div", { className: "min-w-0", children: [authorNode, roleNode] })] })] }, item.id));
        }) }));
};
export default TestimonialsList;
