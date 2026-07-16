import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React from 'react';
import { cn } from '../../utils/cn';
import { normalizeCardsAtomProps, } from './cards-content';
import { renderRepeatableField } from '../../atoms/repeatable';
const CARD_FIELD_IDS = ['image', 'eyebrow', 'title', 'body', 'cta'];
const GRID_CLASSES = {
    '1': 'grid-cols-1',
    '2': 'grid-cols-1 md:grid-cols-2',
    '3': 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3',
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
const CARD_CLASSES = {
    outline: 'border border-theme-border',
    soft: 'border border-transparent bg-theme-muted',
    elevated: 'border border-theme-border bg-theme-background',
};
export const CardsList = ({ items, fields, columns = '3', gap = 'md', align = 'left', variant = 'elevated', className, selectedField, onFieldSelect, renderField, }) => {
    const normalized = normalizeCardsAtomProps({
        fields,
        items,
        columns,
        gap,
        align,
        variant,
        className,
    });
    if (normalized.items.length === 0) {
        return null;
    }
    return (_jsx("div", { className: cn('grid w-full', GRID_CLASSES[columns], GAP_CLASSES[gap], className), "data-columns": columns, "data-variant": variant, children: normalized.items.map((item) => (_jsxs("article", { className: cn('group relative flex h-full flex-col gap-6 overflow-hidden rounded-[30px] p-8 transition-transform duration-200 hover:-translate-y-1', ALIGN_CLASSES[align], CARD_CLASSES[variant]), children: [_jsx("div", { className: "relative z-10 flex flex-col gap-4", children: CARD_FIELD_IDS.map((fieldId) => {
                        const field = normalized.fields[fieldId];
                        if (!field.enabled || fieldId === 'cta') {
                            return null;
                        }
                        const fieldNode = renderRepeatableField({
                            item,
                            fieldId,
                            field,
                            value: item.values[fieldId],
                            selectedField,
                            onFieldSelect,
                            renderField,
                            textFallbackAlign: align,
                        });
                        return fieldNode ? _jsx(React.Fragment, { children: fieldNode }, fieldId) : null;
                    }) }), normalized.fields.cta.enabled
                    ? renderRepeatableField({
                        item,
                        fieldId: 'cta',
                        field: normalized.fields.cta,
                        value: item.values.cta,
                        selectedField,
                        onFieldSelect,
                        renderField,
                        className: cn('relative z-10 mt-auto pt-2', align === 'center' && 'self-center'),
                        textFallbackAlign: align,
                    })
                    : null] }, item.id))) }));
};
export default CardsList;
