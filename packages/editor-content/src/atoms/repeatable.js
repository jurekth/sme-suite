import { jsx as _jsx } from "react/jsx-runtime";
import React from 'react';
import { ImageAtom } from './ImageAtom';
import { LinkAtom } from './LinkAtom';
import { TextAtom } from './TextAtom';
import { cn } from '../utils/cn';
export function textRepeatableField(field) {
    return { atomType: 'text', ...field };
}
export function imageRepeatableField(field) {
    return { atomType: 'image', ...field };
}
export function linkRepeatableField(field) {
    return { atomType: 'link', ...field };
}
export function defineRepeatableFields(fields) {
    return fields;
}
export function isRepeatableTextField(field) {
    return field.atomType === 'text';
}
function isRecord(value) {
    return !!value && typeof value === 'object' && !Array.isArray(value);
}
function cloneObject(value) {
    return { ...value };
}
function mergeObject(base, patch) {
    return {
        ...base,
        ...patch,
    };
}
function generateRepeatableItemId(prefix) {
    return `${prefix}-${crypto.randomUUID()}`;
}
export function cloneRepeatableFields(fields) {
    const entries = Object.entries(fields).map(([fieldId, field]) => [
        fieldId,
        {
            ...field,
            sharedProps: cloneObject(field.sharedProps),
            defaultValue: cloneObject(field.defaultValue),
        },
    ]);
    return Object.fromEntries(entries);
}
export function mergeRepeatableFields(defaults, input) {
    const defaultFields = cloneRepeatableFields(defaults);
    if (!input) {
        return defaultFields;
    }
    const entries = Object.entries(defaultFields).map(([fieldId, field]) => {
        const fieldPatch = input[fieldId];
        if (!fieldPatch) {
            return [fieldId, field];
        }
        return [
            fieldId,
            {
                ...field,
                ...fieldPatch,
                atomType: field.atomType,
                sharedProps: mergeObject(field.sharedProps, fieldPatch.sharedProps),
                defaultValue: mergeObject(field.defaultValue, fieldPatch.defaultValue),
            },
        ];
    });
    return Object.fromEntries(entries);
}
export function createRepeatableItem(fields, values = {}, options = {}) {
    const itemValues = Object.fromEntries(Object.entries(fields).map(([fieldId, field]) => {
        const valuePatch = values[fieldId];
        return [fieldId, mergeObject(field.defaultValue, valuePatch)];
    }));
    return {
        id: options.id ?? generateRepeatableItemId(options.idPrefix ?? 'item'),
        values: itemValues,
    };
}
export function isRepeatableItem(item) {
    return isRecord(item) && typeof item.id === 'string' && isRecord(item.values);
}
export function normalizeRepeatableItem(fields, item) {
    return createRepeatableItem(fields, item.values, { id: item.id });
}
export function normalizeRepeatableItems(fields, items = []) {
    return items.map((item) => normalizeRepeatableItem(fields, item));
}
export function patchRepeatableField(fields, fieldId, patch) {
    const field = fields[fieldId];
    return {
        ...fields,
        [fieldId]: {
            ...field,
            ...patch,
            atomType: field.atomType,
            sharedProps: mergeObject(field.sharedProps, patch.sharedProps),
            defaultValue: mergeObject(field.defaultValue, patch.defaultValue),
        },
    };
}
export function patchRepeatableItemValue(items, itemId, fieldId, patch) {
    return items.map((item) => {
        if (item.id !== itemId) {
            return item;
        }
        const currentValue = item.values[fieldId];
        return {
            ...item,
            values: {
                ...item.values,
                [fieldId]: {
                    ...currentValue,
                    ...patch,
                },
            },
        };
    });
}
export function getRepeatableTextValue(item, fieldId) {
    return item.values[fieldId];
}
export function patchRepeatableTextValue(items, itemId, fieldId, content) {
    return patchRepeatableItemValue(items, itemId, fieldId, {
        content,
    });
}
export function renderRepeatableField({ item, fieldId, field, value, selectedField, onFieldSelect, renderField, className, textFallbackAlign, }) {
    const customField = renderField?.({ item, fieldId, field, value });
    if (customField !== undefined) {
        return customField;
    }
    const isSelected = selectedField?.itemId === item.id && selectedField.fieldId === fieldId;
    const interactiveProps = onFieldSelect
        ? {
            role: 'button',
            tabIndex: 0,
            'data-repeatable-item-id': item.id,
            'data-repeatable-field-id': fieldId,
            'data-selected': isSelected || undefined,
            onClick: (event) => {
                event.preventDefault();
                event.stopPropagation();
                onFieldSelect({ itemId: item.id, fieldId });
            },
            onKeyDown: (event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    event.stopPropagation();
                    onFieldSelect({ itemId: item.id, fieldId });
                }
            },
            className: cn('rounded-sm outline-none ring-page-editor-accent/0 transition-shadow focus-visible:ring-2', isSelected && 'ring-2 ring-page-editor-accent', className),
        }
        : {
            className,
        };
    if (field.atomType === 'image') {
        const imageValue = value;
        return (_jsx("div", { ...interactiveProps, children: _jsx(ImageAtom, { ...field.sharedProps, mediaId: imageValue?.mediaId, mediaUrl: imageValue?.mediaUrl, alt: imageValue?.alt ?? '', caption: imageValue?.caption }) }));
    }
    if (field.atomType === 'text') {
        const textValue = value;
        const textProps = {
            ...field.sharedProps,
            align: field.sharedProps.align ?? textFallbackAlign,
            content: textValue?.content ?? '',
        };
        if (!textProps.content) {
            return null;
        }
        return (_jsx("div", { ...interactiveProps, children: _jsx(TextAtom, { ...textProps }) }));
    }
    const linkValue = value;
    if (!linkValue?.label) {
        return null;
    }
    const linkProps = {
        ...field.sharedProps,
        label: linkValue.label,
        linkType: linkValue.linkType,
        href: linkValue.href || '#',
        pageSlug: linkValue.pageSlug,
        openInNewTab: linkValue.openInNewTab,
        icon: _jsx("span", { "aria-hidden": "true", children: "\u2192" }),
    };
    return (_jsx("div", { ...interactiveProps, children: _jsx(LinkAtom, { ...linkProps }) }));
}
