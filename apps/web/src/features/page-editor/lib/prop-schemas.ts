/**
 * Component Property Schemas
 *
 * Inspector field definitions for each atom type.
 * Now derived from ATOM_DEFINITIONS — this file re-exports
 * the canonical field definitions as a convenient lookup.
 */

import { ATOM_DEFINITIONS } from '@sme-suite/editor-content';
import type { PropField } from '@f/page-editor/lib/types';
import type { ComponentVariant } from '@sme-suite/editor-content';

/**
 * Component property schemas for the editor inspector.
 * Derived from ATOM_DEFINITIONS — the single source of truth.
 */
export const COMPONENT_PROP_SCHEMAS: Partial<Record<ComponentVariant, PropField[]>> =
  Object.fromEntries(
    Object.entries(ATOM_DEFINITIONS).map(([key, def]) => [key, def.fields as PropField[]])
  );