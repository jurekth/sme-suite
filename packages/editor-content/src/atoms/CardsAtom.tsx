import React from 'react';

import { cn } from '../utils/cn';
import { ImageAtom, type ImageAtomProps } from './ImageAtom';
import { LinkAtom, type LinkAtomProps } from './LinkAtom';
import { TextAtom, type TextAtomProps } from './TextAtom';
import type {
  CardsAlign,
  CardsAtomColumnCount,
  CardsGap,
  CardsVariant,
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

export interface LegacyCardsAtomItem {
  eyebrow?: string;
  title: string;
  body?: string;
  href?: string;
  ctaLabel?: string;
}

export type CardsAtomFieldId = 'image' | 'eyebrow' | 'title' | 'body' | 'cta';

export interface CardsTextFieldSharedProps {
  as: 'heading' | 'paragraph' | 'eyebrow';
  size?: HeadingSize | ParagraphSize | EyebrowSize;
  align?: TextAlign;
  pretty?: boolean;
}

export interface CardsImageFieldSharedProps {
  aspectRatio?: ImageAspectRatio;
  objectFit?: ImageObjectFit;
  rounded?: ImageRounded;
  width?: ImageAtomProps['width'];
}

export interface CardsLinkFieldSharedProps {
  variant?: LinkVariant;
  size?: LinkSize;
}

export interface CardsTextValue {
  content: string;
}

export interface CardsImageValue {
  mediaId?: string;
  mediaUrl?: string;
  alt: string;
  caption?: string;
}

export interface CardsLinkValue {
  label: string;
  href: string;
  openInNewTab?: boolean;
}

export interface CardsTextField {
  atomType: 'text';
  label: string;
  enabled?: boolean;
  sharedProps: CardsTextFieldSharedProps;
}

export interface CardsImageField {
  atomType: 'image';
  label: string;
  enabled?: boolean;
  sharedProps: CardsImageFieldSharedProps;
}

export interface CardsLinkField {
  atomType: 'link';
  label: string;
  enabled?: boolean;
  sharedProps: CardsLinkFieldSharedProps;
}

export interface CardsAtomFields {
  image?: CardsImageField;
  eyebrow?: CardsTextField;
  title?: CardsTextField;
  body?: CardsTextField;
  cta?: CardsLinkField;
}

export type NormalizedCardsAtomFields = Required<CardsAtomFields>;
export type CardsAtomField = CardsImageField | CardsTextField | CardsLinkField;

export interface CardsAtomItemValues {
  image?: CardsImageValue;
  eyebrow?: CardsTextValue;
  title?: CardsTextValue;
  body?: CardsTextValue;
  cta?: CardsLinkValue;
}

export interface CardsAtomStructuredItem {
  id: string;
  values: CardsAtomItemValues;
}

export type CardsAtomItem = CardsAtomStructuredItem;
export type CardsAtomItemsInput = Array<CardsAtomStructuredItem | LegacyCardsAtomItem>;

export interface CardsAtomProps {
  fields?: CardsAtomFields;
  items: CardsAtomItemsInput;
  columns?: CardsAtomColumnCount;
  /** @deprecated Use `columns` instead. */
  mobileColumns?: CardsAtomColumnCount;
  /** @deprecated Use `columns` instead. */
  tabletColumns?: CardsAtomColumnCount;
  /** @deprecated Use `columns` instead. */
  desktopColumns?: CardsAtomColumnCount;
  gap?: CardsGap;
  align?: CardsAlign;
  variant?: CardsVariant;
  className?: string;
}

export interface CardsAtomFieldTarget {
  itemId: string;
  fieldId: CardsAtomFieldId;
}

export interface CardsAtomRuntimeProps {
  selectedField?: CardsAtomFieldTarget | null;
  onFieldSelect?: (target: CardsAtomFieldTarget) => void;
  renderField?: (args: {
    item: CardsAtomStructuredItem;
    fieldId: CardsAtomFieldId;
    field: CardsAtomField;
    value: CardsTextValue | CardsImageValue | CardsLinkValue | undefined;
  }) => React.ReactNode;
}

export const DEFAULT_CARDS_ATOM_FIELDS: NormalizedCardsAtomFields = {
  image: {
    atomType: 'image',
    label: 'Image',
    enabled: false,
    sharedProps: {
      aspectRatio: '4/3',
      objectFit: 'cover',
      rounded: 'lg',
      width: 'full',
    },
  },
  eyebrow: {
    atomType: 'text',
    label: 'Eyebrow',
    enabled: true,
    sharedProps: {
      as: 'eyebrow',
      size: 'Base',
    },
  },
  title: {
    atomType: 'text',
    label: 'Title',
    enabled: true,
    sharedProps: {
      as: 'heading',
      size: 'lg',
      pretty: true,
    },
  },
  body: {
    atomType: 'text',
    label: 'Body',
    enabled: true,
    sharedProps: {
      as: 'paragraph',
      size: 'Base',
      pretty: true,
    },
  },
  cta: {
    atomType: 'link',
    label: 'CTA',
    enabled: true,
    sharedProps: {
      variant: 'default',
      size: 'md',
    },
  },
};

const CARD_FIELD_IDS = ['image', 'eyebrow', 'title', 'body', 'cta'] as const;

function generateCardItemId() {
  return `card-${Math.random().toString(36).substring(2, 9)}`;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

function isStructuredCardItem(item: CardsAtomStructuredItem | LegacyCardsAtomItem): item is CardsAtomStructuredItem {
  return isRecord(item) && typeof item.id === 'string' && isRecord(item.values);
}

function cloneCardFields(fields: NormalizedCardsAtomFields): NormalizedCardsAtomFields {
  return {
    image: { ...fields.image, sharedProps: { ...fields.image.sharedProps } },
    eyebrow: { ...fields.eyebrow, sharedProps: { ...fields.eyebrow.sharedProps } },
    title: { ...fields.title, sharedProps: { ...fields.title.sharedProps } },
    body: { ...fields.body, sharedProps: { ...fields.body.sharedProps } },
    cta: { ...fields.cta, sharedProps: { ...fields.cta.sharedProps } },
  };
}

export function createDefaultCardsAtomFields(): NormalizedCardsAtomFields {
  return cloneCardFields(DEFAULT_CARDS_ATOM_FIELDS);
}

export function mergeCardsAtomFields(fields?: CardsAtomFields): NormalizedCardsAtomFields {
  const defaults = createDefaultCardsAtomFields();

  if (!fields) {
    return defaults;
  }

  return {
    image: {
      ...defaults.image,
      ...fields.image,
      sharedProps: {
        ...defaults.image.sharedProps,
        ...fields.image?.sharedProps,
      },
    },
    eyebrow: {
      ...defaults.eyebrow,
      ...fields.eyebrow,
      sharedProps: {
        ...defaults.eyebrow.sharedProps,
        ...fields.eyebrow?.sharedProps,
      },
    },
    title: {
      ...defaults.title,
      ...fields.title,
      sharedProps: {
        ...defaults.title.sharedProps,
        ...fields.title?.sharedProps,
      },
    },
    body: {
      ...defaults.body,
      ...fields.body,
      sharedProps: {
        ...defaults.body.sharedProps,
        ...fields.body?.sharedProps,
      },
    },
    cta: {
      ...defaults.cta,
      ...fields.cta,
      sharedProps: {
        ...defaults.cta.sharedProps,
        ...fields.cta?.sharedProps,
      },
    },
  };
}

export function createCardsAtomItem(
  values: Partial<CardsAtomItemValues> = {},
  id = generateCardItemId(),
): CardsAtomStructuredItem {
  return {
    id,
    values: {
      image: values.image,
      eyebrow: values.eyebrow ?? { content: 'New Card' },
      title: values.title ?? { content: 'Card title' },
      body: values.body ?? { content: 'Explain the value of this card.' },
      cta: values.cta ?? { label: 'Learn more', href: '#' },
    },
  };
}

function legacyCardToStructured(item: LegacyCardsAtomItem, index: number): CardsAtomStructuredItem {
  return createCardsAtomItem(
    {
      eyebrow: item.eyebrow ? { content: item.eyebrow } : undefined,
      title: { content: item.title },
      body: item.body ? { content: item.body } : undefined,
      cta:
        item.href || item.ctaLabel
          ? {
              label: item.ctaLabel ?? 'Learn more',
              href: item.href ?? '#',
            }
          : undefined,
    },
    `card-${index + 1}`,
  );
}

export function normalizeCardsAtomProps(props: CardsAtomProps) {
  return {
    ...props,
    fields: mergeCardsAtomFields(props.fields),
    items: (props.items ?? []).map((item, index) =>
      isStructuredCardItem(item) ? item : legacyCardToStructured(item, index),
    ),
  };
}

const SINGLE_PROP_GRID_CLASSES = {
  '1': 'grid-cols-1',
  '2': 'grid-cols-1 md:grid-cols-2',
  '3': 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3',
  '4': 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-4',
} satisfies Record<CardsAtomColumnCount, string>;

const BASE_GRID_CLASSES: Record<CardsAtomColumnCount, string> = {
  '1': 'grid-cols-1',
  '2': 'grid-cols-2',
  '3': 'grid-cols-3',
  '4': 'grid-cols-4',
};

const TABLET_GRID_CLASSES: Record<CardsAtomColumnCount, string> = {
  '1': 'md:grid-cols-1',
  '2': 'md:grid-cols-2',
  '3': 'md:grid-cols-3',
  '4': 'md:grid-cols-4',
};

const DESKTOP_GRID_CLASSES: Record<CardsAtomColumnCount, string> = {
  '1': 'lg:grid-cols-1',
  '2': 'lg:grid-cols-2',
  '3': 'lg:grid-cols-3',
  '4': 'lg:grid-cols-4',
};

const GAP_CLASSES = {
  sm: 'gap-4',
  md: 'gap-6',
  lg: 'gap-8',
} satisfies Record<CardsGap, string>;

const ALIGN_CLASSES = {
  left: 'items-start text-left',
  center: 'items-center text-center',
} satisfies Record<CardsAlign, string>;

const CARD_CLASSES = {
  outline:
    'border border-white/80 bg-white/85 shadow-[0_1px_1px_rgba(15,23,42,0.04),0_20px_48px_rgba(15,23,42,0.08)] backdrop-blur',
  soft:
    'border border-transparent bg-neutral-50 shadow-[0_1px_1px_rgba(15,23,42,0.02),0_10px_30px_rgba(15,23,42,0.05)]',
  elevated:
    'border border-white/80 bg-white shadow-[0_1px_1px_rgba(15,23,42,0.05),0_24px_56px_rgba(15,23,42,0.1)]',
} satisfies Record<CardsVariant, string>;

function getResponsiveColumns({
  columns,
  mobileColumns,
  tabletColumns,
  desktopColumns,
}: Pick<CardsAtomProps, 'columns' | 'mobileColumns' | 'tabletColumns' | 'desktopColumns'>) {
  const hasLegacyResponsiveColumns = Boolean(mobileColumns || tabletColumns || desktopColumns);

  if (!hasLegacyResponsiveColumns) {
    const resolvedColumns = columns ?? '3';
    return {
      gridClasses: SINGLE_PROP_GRID_CLASSES[resolvedColumns],
      mobile: '1',
      tablet: resolvedColumns === '1' ? '1' : '2',
      desktop: resolvedColumns,
    };
  }

  const resolvedDesktop = desktopColumns ?? tabletColumns ?? mobileColumns ?? columns ?? '3';
  const resolvedTablet =
    tabletColumns ??
    (resolvedDesktop === '1' ? '1' : '2');
  const resolvedMobile = mobileColumns ?? '1';

  return {
    gridClasses: cn(
      BASE_GRID_CLASSES[resolvedMobile],
      TABLET_GRID_CLASSES[resolvedTablet],
      DESKTOP_GRID_CLASSES[resolvedDesktop],
    ),
    mobile: resolvedMobile,
    tablet: resolvedTablet,
    desktop: resolvedDesktop,
  };
}

export const CardsAtom: React.FC<CardsAtomProps & CardsAtomRuntimeProps> = ({
  items,
  fields,
  columns = '3',
  mobileColumns,
  tabletColumns,
  desktopColumns,
  gap = 'md',
  align = 'left',
  variant = 'elevated',
  className,
  selectedField,
  onFieldSelect,
  renderField,
}) => {
  const normalized = normalizeCardsAtomProps({
    fields,
    items,
    columns,
    mobileColumns,
    tabletColumns,
    desktopColumns,
    gap,
    align,
    variant,
    className,
  });

  if (normalized.items.length === 0) {
    return null;
  }

  const responsiveColumns = getResponsiveColumns({
    columns,
    mobileColumns,
    tabletColumns,
    desktopColumns,
  });

  return (
    <div
      className={cn('grid w-full', responsiveColumns.gridClasses, GAP_CLASSES[gap], className)}
      data-atom="cards"
      data-columns={responsiveColumns.desktop}
      data-columns-mobile={responsiveColumns.mobile}
      data-columns-tablet={responsiveColumns.tablet}
      data-variant={variant}
    >
      {normalized.items.map((item) => (
        <article
          key={item.id}
          className={cn(
            'group relative flex h-full flex-col gap-6 overflow-hidden rounded-[30px] p-8 transition-transform duration-200 hover:-translate-y-1',
            ALIGN_CLASSES[align],
            CARD_CLASSES[variant]
          )}
        >
          <div
            aria-hidden="true"
            className="absolute inset-x-8 top-0 h-24 rounded-full bg-gradient-to-b from-indigo-100/80 to-transparent blur-2xl"
          />

          <div className="relative z-10 space-y-4">
            {CARD_FIELD_IDS.map((fieldId) => {
              const field = normalized.fields[fieldId];
              if (!field.enabled || fieldId === 'cta') {
                return null;
              }

              const fieldNode = renderCardsField({
                item,
                fieldId,
                field,
                align,
                selectedField,
                onFieldSelect,
                renderField,
              });

              return fieldNode ? <React.Fragment key={fieldId}>{fieldNode}</React.Fragment> : null;
            })}
          </div>

          {normalized.fields.cta.enabled ? (
            renderCardsField({
              item,
              fieldId: 'cta',
              field: normalized.fields.cta,
              align,
              selectedField,
              onFieldSelect,
              renderField,
              className: cn('relative z-10 mt-auto pt-2', align === 'center' && 'self-center'),
            })
          ) : null}
        </article>
      ))}
    </div>
  );
};

function renderCardsField({
  item,
  fieldId,
  field,
  align,
  selectedField,
  onFieldSelect,
  renderField,
  className,
}: {
  item: CardsAtomStructuredItem;
  fieldId: CardsAtomFieldId;
  field: CardsAtomField;
  align: CardsAlign;
  selectedField?: CardsAtomFieldTarget | null;
  onFieldSelect?: (target: CardsAtomFieldTarget) => void;
  renderField?: CardsAtomRuntimeProps['renderField'];
  className?: string;
}) {
  const value = item.values[fieldId];
  const customField = renderField?.({ item, fieldId, field, value });
  if (customField !== undefined) {
    return customField;
  }

  const isSelected = selectedField?.itemId === item.id && selectedField.fieldId === fieldId;
  const interactiveProps = onFieldSelect
    ? {
        role: 'button',
        tabIndex: 0,
        'data-card-item-id': item.id,
        'data-card-field-id': fieldId,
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
    const imageValue = value as CardsImageValue | undefined;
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
    const textValue = value as CardsTextValue | undefined;
    const textProps = {
      ...field.sharedProps,
      align: field.sharedProps.align ?? align,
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

  const linkValue = value as CardsLinkValue | undefined;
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

export default CardsAtom;
