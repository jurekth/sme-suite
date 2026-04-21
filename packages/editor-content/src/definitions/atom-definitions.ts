/**
 * Atom Definitions
 *
 * The canonical registry for all atom types. Each definition owns:
 * - type, label, description, icon
 * - Zod schema for validation
 * - Default props
 * - Inspector field definitions
 * - mapProps function for rendering
 *
 * This is the single source of truth — everything else is derived from here.
 */

import { z } from 'zod';
import type { LucideIcon } from 'lucide-react';
import type { ComponentVariant } from '../types/variants';
import type { PropField } from '../types/prop-fields';

type ComponentPropsInput = Record<string, unknown>;
import {
  MousePointerClick,
  Tag,
  Link2,
  Type,
  ImageIcon,
  Video,
  Star,
  Minus,
  Newspaper,
  Rows3,
  MapPin,
  AlignLeft,
} from 'lucide-react';
import {
  ButtonAtom,
  BadgeAtom,
  LinkAtom,
  TextAtom,
  ImageAtom,
  VideoAtom,
  IconAtom,
  DividerAtom,
  BlogPostCardAtom,
  BlogPostMetaAtom,
  MapAtom,
  TextBlockAtom,
} from '../atoms';
import { DEFAULT_ICON_NAME } from '../atoms/iconify';
import LogoAtom from '../atoms/LogoAtom';

export interface AtomDefinition<TSchema extends z.ZodTypeAny = z.ZodTypeAny> {
  type: ComponentVariant;
  label: string;
  description: string;
  icon: LucideIcon;
  component: React.ComponentType<any>;
  schema: TSchema;
  defaults: z.infer<TSchema>;
  fields: PropField[];
  mapProps: (props: ComponentPropsInput) => z.infer<TSchema>;
}

export const ATOM_DEFINITIONS = {
  button: {
    type: 'button',
    label: 'Button',
    description: 'Clickable button with various styles',
    icon: MousePointerClick,
    component: ButtonAtom,
    schema: ButtonPropsSchema,
    defaults: ButtonPropsSchema.parse({}),
    fields: [
      { key: 'label', label: 'Label', type: 'text' as const, placeholder: 'Button text...' },
      {
        key: 'variant', label: 'Variant', type: 'button-group' as const,
        options: [
          { value: 'primary', label: 'Primary' },
          { value: 'secondary', label: 'Secondary' },
          { value: 'outline', label: 'Outline' },
          { value: 'ghost', label: 'Ghost' },
        ],
      },
      {
        key: 'size', label: 'Size', type: 'button-group' as const,
        options: [
          { value: 'sm', label: 'S' },
          { value: 'md', label: 'M' },
          { value: 'lg', label: 'L' },
        ],
      },
      { key: 'disabled', label: 'Disabled', type: 'boolean' as const, description: 'Make button non-interactive' },
    ],
    mapProps: mapButtonProps,
  } satisfies AtomDefinition<typeof ButtonPropsSchema>,
} as const satisfies Record<string, AtomDefinition>;

// =============================================================================
// DERIVED TYPES
// =============================================================================

export type AtomDefinitionKey = keyof typeof ATOM_DEFINITIONS;
export type AtomDefinitionMap = typeof ATOM_DEFINITIONS;

export type AtomPropsMap = {
  [K in AtomDefinitionKey]: z.infer<(typeof ATOM_DEFINITIONS)[K]['schema']>;
};

export type AtomComponentType = {
  [K in AtomDefinitionKey]: (typeof ATOM_DEFINITIONS)[K]['component'];
};

/**
 * Get an atom definition by component type.
 * Returns undefined if the type is not found.
 */
export function getAtomDefinition(type: string): AtomDefinition | undefined {
  return ATOM_DEFINITIONS[type as AtomDefinitionKey];
}

/**
 * Validate atom props against the Zod schema for a given component type.
 * Returns the parsed (validated) props if valid, or the raw props if no schema is found.
 * Strips unknown keys and applies defaults.
 */
export function validateAtomProps(type: string, props: unknown): Record<string, unknown> {
  const definition = getAtomDefinition(type);
  if (definition) {
    return definition.schema.parse(props) as Record<string, unknown>;
  }
  return props as Record<string, unknown>;
}

