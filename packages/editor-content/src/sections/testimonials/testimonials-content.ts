import {
  createRepeatableItem,
  defineRepeatableFields,
  imageRepeatableField,
  mergeRepeatableFields,
  normalizeRepeatableItems,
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
} from '../../atoms/repeatable';
import type {
  TestimonialsAlign,
  TestimonialsAtomColumnCount,
  TestimonialsGap,
  TestimonialsVariant,
} from '../../atoms/options';
import type { SectionSpacingPreset } from '../shared';

export type {
  TestimonialsAlign,
  TestimonialsAtomColumnCount,
  TestimonialsGap,
  TestimonialsVariant,
};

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

export interface TestimonialsGridContent {
  items: TestimonialsAtomItemsInput;
  fields?: TestimonialsAtomFields;
  columns?: TestimonialsAtomColumnCount;
  gap?: TestimonialsGap;
  align?: TestimonialsAlign;
  variant?: TestimonialsVariant;
  className?: string;
}

export interface TestimonialsGridSettings {}

export interface TestimonialsGridSectionOwnedProps {
  content: NormalizedTestimonialsGridContent;
  settings: TestimonialsGridSettings;
  sectionSpacingTop: SectionSpacingPreset;
  sectionSpacingBottom: SectionSpacingPreset;
}

export type TestimonialsGridSectionOwnedPropsInput = {
  content?: Partial<TestimonialsGridContent>;
  settings?: Partial<TestimonialsGridSettings>;
  sectionSpacingTop?: SectionSpacingPreset;
  sectionSpacingBottom?: SectionSpacingPreset;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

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

export interface NormalizedTestimonialsGridContent {
  items: TestimonialsAtomStructuredItem[];
  fields: NormalizedTestimonialsAtomFields;
  columns: TestimonialsAtomColumnCount;
  gap: TestimonialsGap;
  align: TestimonialsAlign;
  variant: TestimonialsVariant;
  className?: string;
}

export function normalizeTestimonialsAtomProps(
  props: TestimonialsGridContent,
): NormalizedTestimonialsGridContent {
  const fields = mergeTestimonialsAtomFields(props.fields);

  return {
    fields,
    items: normalizeRepeatableItems(fields, props.items ?? []),
    columns: props.columns ?? '3',
    gap: props.gap ?? 'md',
    align: props.align ?? 'left',
    variant: props.variant ?? 'card',
    className: props.className,
  };
}

const DEFAULT_TESTIMONIALS: TestimonialsAtomStructuredItem[] = [
  createTestimonialsAtomItem(
    {
      quote: {
        content:
          'The new site gave us a much sharper first impression. We started getting better-fit enquiries within the first two weeks.',
      },
      author: { content: 'Leah Warren' },
      role: { content: 'Founder, Warren Studio' },
    },
    'testimonial-1',
  ),
  createTestimonialsAtomItem(
    {
      quote: {
        content:
          'It finally feels like our online presence matches the quality of the work we deliver in person. That made sales conversations easier.',
      },
      author: { content: 'Daniel Kim' },
      role: { content: 'Owner, Northline Build Co.' },
    },
    'testimonial-2',
  ),
  createTestimonialsAtomItem(
    {
      quote: {
        content:
          'The structure is simple, clear, and trustworthy. Customers find what they need faster and we spend less time explaining the basics.',
      },
      author: { content: 'Mina Patel' },
      role: { content: 'Director, Elm Street Wellness' },
    },
    'testimonial-3',
  ),
];

export function normalizeTestimonialsGridContent(
  input?: Partial<TestimonialsGridContent>,
): NormalizedTestimonialsGridContent {
  const raw = isRecord(input) ? (input as Partial<TestimonialsGridContent>) : undefined;
  const fields = mergeTestimonialsAtomFields(raw?.fields);
  const items = normalizeRepeatableItems(
    fields,
    Array.isArray(raw?.items) ? (raw!.items as TestimonialsAtomItemsInput) : DEFAULT_TESTIMONIALS,
  );

  return {
    items,
    fields,
    columns: raw?.columns ?? '3',
    gap: raw?.gap ?? 'md',
    align: raw?.align ?? 'left',
    variant: raw?.variant ?? 'card',
    className: raw?.className,
  };
}

export function resolveTestimonialsGridOwnedProps(
  input?: TestimonialsGridSectionOwnedPropsInput,
): TestimonialsGridSectionOwnedProps {
  return {
    content: normalizeTestimonialsGridContent(input?.content),
    settings: {},
    sectionSpacingTop: input?.sectionSpacingTop ?? 'large',
    sectionSpacingBottom: input?.sectionSpacingBottom ?? 'large',
  };
}

export function resolveTestimonialsGridOwnedPropsForRender({
  props,
}: {
  variantId: string;
  props: Record<string, unknown>;
  slots?: Record<string, string[]>;
  nodes?: Record<string, unknown>;
}): TestimonialsGridSectionOwnedProps {
  const rawContent = isRecord(props.content)
    ? (props.content as Partial<TestimonialsGridContent>)
    : undefined;
  const rawSettings = isRecord(props.settings)
    ? (props.settings as Partial<TestimonialsGridSettings>)
    : undefined;

  return {
    content: normalizeTestimonialsGridContent(rawContent),
    settings: rawSettings ?? {},
    sectionSpacingTop: (props.sectionSpacingTop as SectionSpacingPreset) ?? 'large',
    sectionSpacingBottom: (props.sectionSpacingBottom as SectionSpacingPreset) ?? 'large',
  };
}