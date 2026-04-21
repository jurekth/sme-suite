/**
 * Editor Content - Prop Field Types
 *
 * Defines the schema for property editor fields used in the inspector UI.
 * These describe how each atom property should be rendered and edited.
 */

// =============================================================================
// PROP FIELD TYPES
// =============================================================================

export type PropFieldType =
  | 'text'
  | 'number'
  | 'boolean'
  | 'select'
  | 'button-group'
  | 'color'
  | 'slider'
  | 'link-type'
  | 'page-select'
  | 'icon-search';

export interface BasePropField {
  key: string;
  label: string;
  type: PropFieldType;
  placeholder?: string;
}

export interface TextPropField extends BasePropField {
  type: 'text';
}

export interface NumberPropField extends BasePropField {
  type: 'number';
  min?: number;
  max?: number;
  step?: number;
}

export interface BooleanPropField extends BasePropField {
  type: 'boolean';
  description?: string;
}

export interface SelectPropField extends BasePropField {
  type: 'select';
  options: Array<{ value: string; label: string }>;
}

export interface ButtonGroupPropField extends BasePropField {
  type: 'button-group';
  options: Array<{ value: string; label: string }>;
}

export interface ColorPropField extends BasePropField {
  type: 'color';
}

export interface SliderPropField extends BasePropField {
  type: 'slider';
  min: number;
  max: number;
  step?: number;
}

export interface LinkTypePropField extends BasePropField {
  type: 'link-type';
}

export interface PageSelectPropField extends BasePropField {
  type: 'page-select';
}

export interface IconSearchPropField extends BasePropField {
  type: 'icon-search';
}

export type PropField =
  | TextPropField
  | NumberPropField
  | BooleanPropField
  | SelectPropField
  | ButtonGroupPropField
  | ColorPropField
  | SliderPropField
  | LinkTypePropField
  | PageSelectPropField
  | IconSearchPropField;