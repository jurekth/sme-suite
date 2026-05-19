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
  GalleryAtomColumnCount,
  GalleryGap,
  GalleryVariant,
} from './options';

const GALLERY_FIELD_IDS = ['image', 'caption'] as const;

export type GalleryAtomFieldId = (typeof GALLERY_FIELD_IDS)[number];

export const DEFAULT_GALLERY_ATOM_FIELDS = defineRepeatableFields({
  image: imageRepeatableField({
    label: 'Image',
    enabled: true,
    sharedProps: {
      aspectRatio: '4/3',
      objectFit: 'cover',
      rounded: 'md',
      width: 'full',
    },
    defaultValue: {
      alt: 'Gallery image',
    },
  }),
  caption: textRepeatableField({
    label: 'Caption',
    enabled: true,
    sharedProps: {
      as: 'paragraph',
      size: 'SM',
      className: 'text-theme-muted-foreground',
    },
    defaultValue: {
      content: 'Project detail',
    },
  }),
} satisfies Record<GalleryAtomFieldId, RepeatableField>);

export type GalleryAtomFieldDefinitions = typeof DEFAULT_GALLERY_ATOM_FIELDS;
export type GalleryAtomFields = RepeatableFieldsInput<GalleryAtomFieldDefinitions>;
export type NormalizedGalleryAtomFields = GalleryAtomFieldDefinitions;
export type GalleryAtomField = GalleryAtomFieldDefinitions[GalleryAtomFieldId];
export type GalleryAtomFieldTarget = RepeatableFieldTarget<GalleryAtomFieldId>;
export type GalleryAtomItemValues = RepeatableItemValues<GalleryAtomFieldDefinitions>;
export type GalleryAtomStructuredItem = RepeatableItem<GalleryAtomFieldDefinitions>;
export type GalleryAtomItem = GalleryAtomStructuredItem;
export type GalleryAtomItemsInput = RepeatableItemsInput<GalleryAtomFieldDefinitions>;
export type GalleryAtomRuntimeProps = RepeatableRuntimeProps<GalleryAtomFieldDefinitions>;
export type GalleryImageField = RepeatableImageField;
export type GalleryImageValue = RepeatableImageValue;
export type GalleryTextField = RepeatableTextField;
export type GalleryTextValue = RepeatableTextValue;

export interface GalleryAtomProps {
  fields?: GalleryAtomFields;
  items: GalleryAtomItemsInput;
  columns?: GalleryAtomColumnCount;
  gap?: GalleryGap;
  variant?: GalleryVariant;
  className?: string;
}

export type NormalizedGalleryAtomProps = Omit<GalleryAtomProps, 'fields' | 'items'> & {
  fields: NormalizedGalleryAtomFields;
  items: GalleryAtomStructuredItem[];
};

export function createDefaultGalleryAtomFields(): NormalizedGalleryAtomFields {
  return mergeGalleryAtomFields();
}

export function mergeGalleryAtomFields(fields?: GalleryAtomFields): NormalizedGalleryAtomFields {
  return mergeRepeatableFields(DEFAULT_GALLERY_ATOM_FIELDS, fields);
}

export function createGalleryAtomItem(
  values: Partial<GalleryAtomItemValues> = {},
  id?: string,
): GalleryAtomStructuredItem {
  return createRepeatableItem(mergeGalleryAtomFields(), values, {
    id,
    idPrefix: 'gallery',
  });
}

export function normalizeGalleryAtomProps(props: GalleryAtomProps): NormalizedGalleryAtomProps {
  const fields = mergeGalleryAtomFields(props.fields);

  return {
    ...props,
    fields,
    items: normalizeRepeatableItems(fields, props.items ?? []),
  };
}

const GRID_CLASSES = {
  '1': 'grid-cols-1',
  '2': 'grid-cols-1 md:grid-cols-2',
  '3': 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3',
  '4': 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-4',
} satisfies Record<GalleryAtomColumnCount, string>;

const GAP_CLASSES = {
  sm: 'gap-4',
  md: 'gap-6',
  lg: 'gap-8',
} satisfies Record<GalleryGap, string>;

const ITEM_CLASSES = {
  clean: 'bg-transparent',
  framed: 'rounded-2xl bg-theme-background p-2 shadow-sm ring-1 ring-theme-border',
  overlay: 'relative overflow-hidden rounded-2xl bg-theme-muted',
} satisfies Record<GalleryVariant, string>;

export const GalleryAtom: React.FC<GalleryAtomProps & GalleryAtomRuntimeProps> = ({
  items,
  fields,
  columns = '3',
  gap = 'md',
  variant = 'clean',
  className,
  selectedField,
  onFieldSelect,
  renderField,
}) => {
  const normalized = normalizeGalleryAtomProps({
    fields,
    items,
    columns,
    gap,
    variant,
    className,
  });

  if (normalized.items.length === 0) {
    return null;
  }

  return (
    <div
      className={cn('grid w-full', GRID_CLASSES[columns], GAP_CLASSES[gap], className)}
      data-atom="gallery"
      data-columns={columns}
      data-variant={variant}
    >
      {normalized.items.map((item) => {
        const imageField = normalized.fields.image;
        const captionField = normalized.fields.caption;

        const imageNode = imageField.enabled
          ? renderRepeatableField({
              item,
              fieldId: 'image',
              field: imageField,
              value: item.values.image,
              selectedField,
              onFieldSelect,
              renderField,
            })
          : null;

        const captionNode = captionField.enabled
          ? renderRepeatableField({
              item,
              fieldId: 'caption',
              field: captionField,
              value: item.values.caption,
              selectedField,
              onFieldSelect,
              renderField,
            })
          : null;

        return (
          <figure
            key={item.id}
            className={cn('m-0 min-w-0', ITEM_CLASSES[variant])}
            data-gallery-item-id={item.id}
          >
            {imageNode}
            {captionNode ? (
              variant === 'overlay' ? (
                <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/35 to-transparent p-4 pt-14 [&_*]:text-white">
                  {captionNode}
                </figcaption>
              ) : (
                <figcaption className={cn('mt-3', variant === 'framed' && 'px-1 pb-1')}>
                  {captionNode}
                </figcaption>
              )
            ) : null}
          </figure>
        );
      })}
    </div>
  );
};

export default GalleryAtom;
