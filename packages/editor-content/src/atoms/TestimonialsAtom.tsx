import React from 'react';

import { cn } from '../utils/cn';
import {
  createRepeatableItem,
  defineRepeatableFields,
  imageRepeatableField,
  mergeRepeatableFields,
  normalizeRepeatableItems,
  renderRepeatableField,
  textRepeatableField,
  type RepeatableField,
  type RepeatableFieldTarget,
  type RepeatableFieldsInput,
  type RepeatableImageField,
  type RepeatableImageValue,
  type RepeatableItem,
  type RepeatableItemValues,
  type RepeatableItemsInput,
  type RepeatableRuntimeProps,
  type RepeatableTextField,
  type RepeatableTextValue,
} from './repeatable';
import type {
  TestimonialsAlign,
  TestimonialsAtomColumnCount,
  TestimonialsGap,
  TestimonialsVariant,
} from './options';

const TESTIMONIAL_FIELD_IDS = ['quote', 'avatar', 'author', 'role'] as const;

export type TestimonialsAtomFieldId = (typeof TESTIMONIAL_FIELD_IDS)[number];

export const DEFAULT_TESTIMONIALS_ATOM_FIELDS = defineRepeatableFields({
  quote: textRepeatableField({
    label: 'Quote',
    enabled: true,
    sharedProps: {
      as: 'paragraph',
      size: 'Base',
      pretty: true,
      className: 'text-base/8 text-theme-muted-foreground',
    },
    defaultValue: {
      content:
        'The new site gave us a much sharper first impression. We started getting better-fit enquiries within the first two weeks.',
    },
  }),
  avatar: imageRepeatableField({
    label: 'Avatar',
    enabled: false,
    sharedProps: {
      aspectRatio: 'square',
      objectFit: 'cover',
      rounded: 'full',
      width: '48px',
      className: 'shrink-0',
    },
    defaultValue: {
      alt: '',
    },
  }),
  author: textRepeatableField({
    label: 'Author',
    enabled: true,
    sharedProps: {
      as: 'paragraph',
      size: 'SM',
      className: 'font-semibold text-theme-foreground',
    },
    defaultValue: {
      content: 'Leah Warren',
    },
  }),
  role: textRepeatableField({
    label: 'Role',
    enabled: true,
    sharedProps: {
      as: 'paragraph',
      size: 'SM',
      className: 'mt-1 text-theme-muted-foreground',
    },
    defaultValue: {
      content: 'Founder, Warren Studio',
    },
  }),
} satisfies Record<TestimonialsAtomFieldId, RepeatableField>);

export type TestimonialsAtomFieldDefinitions = typeof DEFAULT_TESTIMONIALS_ATOM_FIELDS;
export type TestimonialsAtomFields = RepeatableFieldsInput<TestimonialsAtomFieldDefinitions>;
export type NormalizedTestimonialsAtomFields = TestimonialsAtomFieldDefinitions;
export type TestimonialsAtomField = TestimonialsAtomFieldDefinitions[TestimonialsAtomFieldId];
export type TestimonialsAtomFieldTarget = RepeatableFieldTarget<TestimonialsAtomFieldId>;
export type TestimonialsAtomItemValues = RepeatableItemValues<TestimonialsAtomFieldDefinitions>;
export type TestimonialsAtomStructuredItem = RepeatableItem<TestimonialsAtomFieldDefinitions>;
export type TestimonialsAtomItem = TestimonialsAtomStructuredItem;
export type TestimonialsAtomItemsInput = RepeatableItemsInput<TestimonialsAtomFieldDefinitions>;
export type TestimonialsAtomRuntimeProps = RepeatableRuntimeProps<TestimonialsAtomFieldDefinitions>;
export type TestimonialsTextField = RepeatableTextField;
export type TestimonialsImageField = RepeatableImageField;
export type TestimonialsTextValue = RepeatableTextValue;
export type TestimonialsImageValue = RepeatableImageValue;

export interface TestimonialsAtomProps {
  fields?: TestimonialsAtomFields;
  items: TestimonialsAtomItemsInput;
  columns?: TestimonialsAtomColumnCount;
  gap?: TestimonialsGap;
  align?: TestimonialsAlign;
  variant?: TestimonialsVariant;
  className?: string;
}

export type NormalizedTestimonialsAtomProps = Omit<TestimonialsAtomProps, 'fields' | 'items'> & {
  fields: NormalizedTestimonialsAtomFields;
  items: TestimonialsAtomStructuredItem[];
};

export function createDefaultTestimonialsAtomFields(): NormalizedTestimonialsAtomFields {
  return mergeTestimonialsAtomFields();
}

export function mergeTestimonialsAtomFields(
  fields?: TestimonialsAtomFields,
): NormalizedTestimonialsAtomFields {
  return mergeRepeatableFields(DEFAULT_TESTIMONIALS_ATOM_FIELDS, fields);
}

export function createTestimonialsAtomItem(
  values: Partial<TestimonialsAtomItemValues> = {},
  id?: string,
): TestimonialsAtomStructuredItem {
  return createRepeatableItem(mergeTestimonialsAtomFields(), values, {
    id,
    idPrefix: 'testimonial',
  });
}

export function normalizeTestimonialsAtomProps(
  props: TestimonialsAtomProps,
): NormalizedTestimonialsAtomProps {
  const fields = mergeTestimonialsAtomFields(props.fields);

  return {
    ...props,
    fields,
    items: normalizeRepeatableItems(fields, props.items ?? []),
  };
}

const GRID_CLASSES = {
  '1': 'grid-cols-1',
  '2': 'grid-cols-1 md:grid-cols-2',
  '3': 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
  '4': 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-4',
} satisfies Record<TestimonialsAtomColumnCount, string>;

const GAP_CLASSES = {
  sm: 'gap-4',
  md: 'gap-6',
  lg: 'gap-8',
} satisfies Record<TestimonialsGap, string>;

const ALIGN_CLASSES = {
  left: 'items-start text-left',
  center: 'items-center text-center',
} satisfies Record<TestimonialsAlign, string>;

const BYLINE_CLASSES = {
  left: 'items-center',
  center: 'items-center justify-center text-center',
} satisfies Record<TestimonialsAlign, string>;

const TESTIMONIAL_CLASSES = {
  card: 'bg-theme-background shadow-sm ring-1 ring-theme-foreground/10',
  soft: 'bg-theme-muted shadow-sm ring-1 ring-theme-border',
  minimal: 'bg-transparent shadow-none ring-1 ring-theme-border',
} satisfies Record<TestimonialsVariant, string>;

export const TestimonialsAtom: React.FC<TestimonialsAtomProps & TestimonialsAtomRuntimeProps> = ({
  items,
  fields,
  columns = '3',
  gap = 'md',
  align = 'left',
  variant = 'card',
  className,
  selectedField,
  onFieldSelect,
  renderField,
}) => {
  const normalized = normalizeTestimonialsAtomProps({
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

  return (
    <div
      className={cn('grid w-full', GRID_CLASSES[columns], GAP_CLASSES[gap], className)}
      data-atom="testimonials"
      data-columns={columns}
      data-variant={variant}
    >
      {normalized.items.map((item) => {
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

        return (
          <article
            key={item.id}
            className={cn(
              'flex h-full flex-col rounded-3xl p-8',
              ALIGN_CLASSES[align],
              TESTIMONIAL_CLASSES[variant],
            )}
          >
            <div className="flex-1">{quoteNode}</div>

            <div
              className={cn(
                'mt-8 flex gap-4 border-t border-theme-border pt-5',
                BYLINE_CLASSES[align],
              )}
            >
              {avatarNode}
              <div className="min-w-0">
                {authorNode}
                {roleNode}
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
};

export default TestimonialsAtom;
