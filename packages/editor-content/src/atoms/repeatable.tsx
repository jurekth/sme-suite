import React from 'react';

import { ImageAtom, type ImageAtomProps } from './ImageAtom';
import { LinkAtom, type LinkAtomProps } from './LinkAtom';
import { TextAtom, type TextAtomProps } from './TextAtom';
import type {
  EyebrowSize,
  HeadingSize,
  ImageAspectRatio,
  ImageObjectFit,
  ImageRounded,
  LinkSize,
  LinkVariant,
  ParagraphSize,
  TextAlign,
} from './options';
import { cn } from '../utils/cn';

export interface RepeatableTextSharedProps {
  as: 'heading' | 'paragraph' | 'eyebrow';
  size?: HeadingSize | ParagraphSize | EyebrowSize;
  align?: TextAlign;
  pretty?: boolean;
}

export interface RepeatableImageSharedProps {
  aspectRatio?: ImageAspectRatio;
  objectFit?: ImageObjectFit;
  rounded?: ImageRounded;
  width?: ImageAtomProps['width'];
}

export interface RepeatableLinkSharedProps {
  variant?: LinkVariant;
  size?: LinkSize;
}

export interface RepeatableTextValue {
  content: string;
}

export interface RepeatableImageValue {
  mediaId?: string;
  mediaUrl?: string;
  alt: string;
  caption?: string;
}

export interface RepeatableLinkValue {
  label: string;
  href: string;
  openInNewTab?: boolean;
}

export interface RepeatableFieldBase<
  TAtomType extends 'text' | 'image' | 'link',
  TSharedProps extends object,
  TValue extends object,
> {
  atomType: TAtomType;
  label: string;
  enabled?: boolean;
  sharedProps: TSharedProps;
  defaultValue: TValue;
}

export type RepeatableTextField = RepeatableFieldBase<
  'text',
  RepeatableTextSharedProps,
  RepeatableTextValue
>;

export type RepeatableImageField = RepeatableFieldBase<
  'image',
  RepeatableImageSharedProps,
  RepeatableImageValue
>;

export type RepeatableLinkField = RepeatableFieldBase<
  'link',
  RepeatableLinkSharedProps,
  RepeatableLinkValue
>;

export type RepeatableField =
  | RepeatableTextField
  | RepeatableImageField
  | RepeatableLinkField;

export type RepeatableFields = Record<string, RepeatableField>;

export type RepeatableFieldId<TFields extends RepeatableFields> = Extract<keyof TFields, string>;

export type RepeatableTextFieldId<TFields extends RepeatableFields> = Extract<{
  [TFieldId in keyof TFields]: TFields[TFieldId] extends RepeatableTextField ? TFieldId : never;
}[keyof TFields], string>;

export type RepeatableValueOf<TField extends RepeatableField> =
  TField extends RepeatableFieldBase<'text' | 'image' | 'link', object, infer TValue> ? TValue : never;

export type RepeatableValueFor<
  TFields extends RepeatableFields,
  TFieldId extends RepeatableFieldId<TFields>,
> = RepeatableValueOf<TFields[TFieldId]>;

export type RepeatableItemValues<TFields extends RepeatableFields> = Partial<{
  [TFieldId in keyof TFields]: RepeatableValueOf<TFields[TFieldId]>;
}>;

export interface RepeatableItem<TFields extends RepeatableFields> {
  id: string;
  values: RepeatableItemValues<TFields>;
}

export type RepeatableItemsInput<TFields extends RepeatableFields, TLegacyItem = never> =
  Array<RepeatableItem<TFields> | TLegacyItem>;

export type RepeatableFieldInput<TField extends RepeatableField> =
  Partial<Omit<TField, 'atomType' | 'sharedProps' | 'defaultValue'>> & {
    atomType?: TField['atomType'];
    sharedProps?: Partial<TField['sharedProps']>;
    defaultValue?: Partial<TField['defaultValue']>;
  };

export type RepeatableFieldsInput<TFields extends RepeatableFields> = Partial<{
  [TFieldId in keyof TFields]: RepeatableFieldInput<TFields[TFieldId]>;
}>;

export type RepeatableFieldPatch<TField extends RepeatableField> = {
  enabled?: boolean;
  label?: string;
  sharedProps?: Partial<TField['sharedProps']>;
  defaultValue?: Partial<TField['defaultValue']>;
};

export interface RepeatableFieldTarget<TFieldId extends string = string> {
  itemId: string;
  fieldId: TFieldId;
}

export type RepeatableRenderField<TFields extends RepeatableFields> = (args: {
  item: RepeatableItem<TFields>;
  fieldId: RepeatableFieldId<TFields>;
  field: TFields[RepeatableFieldId<TFields>];
  value: RepeatableValueOf<TFields[RepeatableFieldId<TFields>]> | undefined;
}) => React.ReactNode | undefined;

export interface RepeatableRuntimeProps<TFields extends RepeatableFields> {
  selectedField?: RepeatableFieldTarget<RepeatableFieldId<TFields>> | null;
  onFieldSelect?: (target: RepeatableFieldTarget<RepeatableFieldId<TFields>>) => void;
  renderField?: RepeatableRenderField<TFields>;
}

export function textRepeatableField(
  field: Omit<RepeatableTextField, 'atomType'>,
): RepeatableTextField {
  return { atomType: 'text', ...field };
}

export function imageRepeatableField(
  field: Omit<RepeatableImageField, 'atomType'>,
): RepeatableImageField {
  return { atomType: 'image', ...field };
}

export function linkRepeatableField(
  field: Omit<RepeatableLinkField, 'atomType'>,
): RepeatableLinkField {
  return { atomType: 'link', ...field };
}

export function defineRepeatableFields<const TFields extends RepeatableFields>(
  fields: TFields,
): TFields {
  return fields;
}

export function isRepeatableTextField(field: RepeatableField): field is RepeatableTextField {
  return field.atomType === 'text';
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

function cloneObject<TValue extends object>(value: TValue): TValue {
  return { ...value };
}

function mergeObject<TValue extends object>(
  base: TValue,
  patch?: Partial<TValue>,
): TValue {
  return {
    ...base,
    ...patch,
  };
}

function generateRepeatableItemId(prefix: string) {
  return `${prefix}-${Math.random().toString(36).substring(2, 9)}`;
}

export function cloneRepeatableFields<TFields extends RepeatableFields>(
  fields: TFields,
): TFields {
  const entries = Object.entries(fields).map(([fieldId, field]) => [
    fieldId,
    {
      ...field,
      sharedProps: cloneObject(field.sharedProps),
      defaultValue: cloneObject(field.defaultValue),
    },
  ]);

  return Object.fromEntries(entries) as TFields;
}

export function mergeRepeatableFields<TFields extends RepeatableFields>(
  defaults: TFields,
  input?: RepeatableFieldsInput<TFields>,
): TFields {
  const defaultFields = cloneRepeatableFields(defaults);

  if (!input) {
    return defaultFields;
  }

  const entries = Object.entries(defaultFields).map(([fieldId, field]) => {
    const fieldPatch = input[fieldId as keyof TFields] as RepeatableFieldInput<typeof field> | undefined;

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

  return Object.fromEntries(entries) as TFields;
}

export function createRepeatableItem<TFields extends RepeatableFields>(
  fields: TFields,
  values: Partial<RepeatableItemValues<TFields>> = {},
  options: {
    id?: string;
    idPrefix?: string;
  } = {},
): RepeatableItem<TFields> {
  const itemValues = Object.fromEntries(
    Object.entries(fields).map(([fieldId, field]) => {
      const valuePatch = values[fieldId as keyof TFields] as Partial<typeof field.defaultValue> | undefined;
      return [fieldId, mergeObject(field.defaultValue, valuePatch)];
    }),
  ) as RepeatableItemValues<TFields>;

  return {
    id: options.id ?? generateRepeatableItemId(options.idPrefix ?? 'item'),
    values: itemValues,
  };
}

export function isRepeatableItem<TFields extends RepeatableFields>(
  item: unknown,
): item is RepeatableItem<TFields> {
  return isRecord(item) && typeof item.id === 'string' && isRecord(item.values);
}

export function normalizeRepeatableItem<TFields extends RepeatableFields>(
  fields: TFields,
  item: RepeatableItem<TFields>,
): RepeatableItem<TFields> {
  return createRepeatableItem(fields, item.values, { id: item.id });
}

export function normalizeRepeatableItems<TFields extends RepeatableFields, TLegacyItem>(
  fields: TFields,
  items: readonly (RepeatableItem<TFields> | TLegacyItem)[] = [],
  legacyToItem: (item: TLegacyItem, index: number, fields: TFields) => RepeatableItem<TFields>,
): RepeatableItem<TFields>[] {
  return items.map((item, index) =>
    isRepeatableItem<TFields>(item)
      ? normalizeRepeatableItem(fields, item)
      : legacyToItem(item as TLegacyItem, index, fields),
  );
}

export function patchRepeatableField<
  TFields extends RepeatableFields,
  TFieldId extends RepeatableFieldId<TFields>,
>(
  fields: TFields,
  fieldId: TFieldId,
  patch: RepeatableFieldPatch<TFields[TFieldId]>,
): TFields {
  const field = fields[fieldId] as TFields[TFieldId];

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

export function patchRepeatableItemValue<
  TFields extends RepeatableFields,
  TFieldId extends RepeatableFieldId<TFields>,
>(
  items: readonly RepeatableItem<TFields>[],
  itemId: string,
  fieldId: TFieldId,
  patch: Partial<RepeatableValueFor<TFields, TFieldId>>,
): RepeatableItem<TFields>[] {
  return items.map((item) => {
    if (item.id !== itemId) {
      return item;
    }

    const currentValue = item.values[fieldId] as RepeatableValueFor<TFields, TFieldId> | undefined;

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

export function getRepeatableTextValue<
  TFields extends RepeatableFields,
  TFieldId extends RepeatableTextFieldId<TFields>,
>(
  item: RepeatableItem<TFields>,
  fieldId: TFieldId,
): RepeatableTextValue | undefined {
  return item.values[fieldId] as RepeatableTextValue | undefined;
}

export function patchRepeatableTextValue<
  TFields extends RepeatableFields,
  TFieldId extends RepeatableTextFieldId<TFields>,
>(
  items: readonly RepeatableItem<TFields>[],
  itemId: string,
  fieldId: TFieldId,
  content: string,
): RepeatableItem<TFields>[] {
  return patchRepeatableItemValue(items, itemId, fieldId, {
    content,
  } as unknown as Partial<RepeatableValueFor<TFields, TFieldId>>);
}

export function renderRepeatableField<TFields extends RepeatableFields>({
  item,
  fieldId,
  field,
  value,
  selectedField,
  onFieldSelect,
  renderField,
  className,
  textFallbackAlign,
}: {
  item: RepeatableItem<TFields>;
  fieldId: RepeatableFieldId<TFields>;
  field: TFields[RepeatableFieldId<TFields>];
  value: RepeatableValueOf<TFields[RepeatableFieldId<TFields>]> | undefined;
  selectedField?: RepeatableFieldTarget<RepeatableFieldId<TFields>> | null;
  onFieldSelect?: (target: RepeatableFieldTarget<RepeatableFieldId<TFields>>) => void;
  renderField?: RepeatableRenderField<TFields>;
  className?: string;
  textFallbackAlign?: TextAlign;
}) {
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
        onClick: (event: React.MouseEvent) => {
          event.preventDefault();
          event.stopPropagation();
          onFieldSelect({ itemId: item.id, fieldId });
        },
        onKeyDown: (event: React.KeyboardEvent) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            event.stopPropagation();
            onFieldSelect({ itemId: item.id, fieldId });
          }
        },
        className: cn(
          'rounded-sm outline-none ring-page-editor-accent/0 transition-shadow focus-visible:ring-2',
          isSelected && 'ring-2 ring-page-editor-accent',
          className,
        ),
      }
    : {
        className,
      };

  if (field.atomType === 'image') {
    const imageValue = value as RepeatableImageValue | undefined;
    return (
      <div {...interactiveProps}>
        <ImageAtom
          {...field.sharedProps}
          mediaId={imageValue?.mediaId}
          mediaUrl={imageValue?.mediaUrl}
          alt={imageValue?.alt ?? ''}
          caption={imageValue?.caption}
        />
      </div>
    );
  }

  if (field.atomType === 'text') {
    const textValue = value as RepeatableTextValue | undefined;
    const textProps = {
      ...field.sharedProps,
      align: field.sharedProps.align ?? textFallbackAlign,
      content: textValue?.content ?? '',
    } as TextAtomProps;

    if (!textProps.content) {
      return null;
    }

    return (
      <div {...interactiveProps}>
        <TextAtom {...textProps} />
      </div>
    );
  }

  const linkValue = value as RepeatableLinkValue | undefined;
  if (!linkValue?.label) {
    return null;
  }

  const linkProps = {
    ...field.sharedProps,
    label: linkValue.label,
    href: linkValue.href || '#',
    openInNewTab: linkValue.openInNewTab,
    icon: <span aria-hidden="true">→</span>,
  } satisfies LinkAtomProps;

  return (
    <div {...interactiveProps}>
      <LinkAtom {...linkProps} />
    </div>
  );
}
