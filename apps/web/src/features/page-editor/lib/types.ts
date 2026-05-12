/**
 * Page Editor - Type Definitions
 *
 * Re-exports the current shared content model from @sme-suite/editor-content
 * and keeps a small editor-local compatibility layer for inspector field types.
 */

import type {
  AtomProps,
  AtomType,
  BuilderNode,
  SectionProps,
} from '@sme-suite/editor-content';
import type { Branding } from '@sme-suite/domain/branding';

export type {
  AtomDraft,
  AtomNode,
  AtomProps,
  AtomPropsMap,
  AtomPropsOf,
  AtomSeed,
  AtomType,
  BaseNode,
  BuilderNode,
  ContainerNode,
  MoveNodePayload,
  NodeType,
  Section,
  SectionBasePropKey,
  SectionBaseProps,
  SectionNode,
  SectionProps,
  SectionType,
  SectionVariantId,
  SlotConstraint,
  SlotDefinition,
  UpdateNodePayload,
} from '@sme-suite/editor-content';

export type { Branding } from '@sme-suite/domain/branding';

export {
  isAtomNode,
  isContainerNode,
  isSectionNode,
} from '@sme-suite/editor-content';

export type ComponentVariant = AtomType;
export type SectionCategory = string;

export interface SectionVariantDefinition {
  variantId: string;
  label: string;
}

type PropFieldBase<TKey extends string, TType extends string> = {
  key: TKey;
  label: string;
  type: TType;
  description?: string;
};

export interface TextPropField<TKey extends string = string> extends PropFieldBase<TKey, 'text'> {
  placeholder?: string;
}

export interface NumberPropField<TKey extends string = string> extends PropFieldBase<TKey, 'number'> {
  min?: number;
  max?: number;
  step?: number;
}

export interface BooleanPropField<TKey extends string = string> extends PropFieldBase<TKey, 'boolean'> {
}

export type FieldOption<TValue extends string = string> = {
  value: TValue;
  label: string;
};

export interface SelectPropField<TKey extends string = string> extends PropFieldBase<TKey, 'select'> {
  options: ReadonlyArray<FieldOption>;
}

export interface ButtonGroupPropField<TKey extends string = string> extends PropFieldBase<TKey, 'button-group'> {
  options: ReadonlyArray<FieldOption>;
}

export interface ColorPropField<TKey extends string = string> extends PropFieldBase<TKey, 'color'> {
}

export interface SliderPropField<TKey extends string = string> extends PropFieldBase<TKey, 'slider'> {
  min: number;
  max: number;
  step?: number;
}

export interface LinkTypePropField<TKey extends string = string> extends PropFieldBase<TKey, 'link-type'> {
}

export interface PageSelectPropField<TKey extends string = string> extends PropFieldBase<TKey, 'page-select'> {
}

export interface IconSearchPropField<TKey extends string = string> extends PropFieldBase<TKey, 'icon-search'> {
}

export type PropField<TKey extends string = string> =
  | TextPropField<TKey>
  | NumberPropField<TKey>
  | BooleanPropField<TKey>
  | SelectPropField<TKey>
  | ButtonGroupPropField<TKey>
  | ColorPropField<TKey>
  | SliderPropField<TKey>
  | LinkTypePropField<TKey>
  | PageSelectPropField<TKey>
  | IconSearchPropField<TKey>;

export type PropFieldType = PropField['type'];

export interface BuilderState {
  branding: Branding;
  page: {
    rootOrder: string[];
    nodes: Record<string, BuilderNode>;
    selectedNodeId: string | null;
    hoveredNodeId: string | null;
  };
}

export type ComponentProps = AtomProps;
export type SectionSettings = SectionProps;

/**
 * @deprecated Use SectionSettings instead.
 */
export type SectionContent = SectionProps;

export type StructuredItemType =
  | 'feature'
  | 'testimonial'
  | 'stat'
  | 'logo'
  | 'team-member'
  | 'pricing-tier'
  | 'faq-item'
  | 'timeline-step'
  | 'gallery-item'
  | 'blog-post';
