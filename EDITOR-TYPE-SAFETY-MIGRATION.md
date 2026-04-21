# Page Editor Type-Safety Migration Plan

## Purpose

This document translates the page editor analysis into a concrete migration plan.

The goal is to make atom and section definitions:

- More type safe
- Less verbose
- Easier to evolve without parallel sources of truth drifting apart

This is a refactor plan, not a product change. It should preserve current editor behavior while tightening compile-time guarantees and reducing repeated definitions.

## Current Problems

### 1. Atom props are weakly typed

`ComponentProps` is an open object with many optional fields and an index signature. That means:

- `componentType: "button"` does not guarantee button-shaped props
- invalid prop combinations compile too easily
- shared mapping functions need defensive fallback code everywhere

Files:

- `packages/editor-content/src/types/props.ts`
- `apps/web/src/features/page-editor/lib/types.ts`

### 2. Section settings are weakly typed

`SectionSettings` is also an open object. That means:

- `variantId: "hero-split"` does not imply a specific settings shape
- inspector settings can drift from the section implementation
- default settings are hand-maintained without type coupling

Files:

- `packages/editor-content/src/types/props.ts`
- `apps/web/src/features/page-editor/components/SectionInspector.tsx`

### 3. The editor has multiple sources of truth

The same concepts are defined in several places:

- atom registry
- atom prop mapper
- editor-local atom prop mapper
- atom picker defaults
- atom inspector field schemas
- section registry
- section catalog
- section settings groups
- slot helper maps
- default content builder

This causes drift and unnecessary maintenance.

### 4. Shared and web-local types already diverge

The editor web app defines its own `ComponentVariant`, `ComponentProps`, and related types that are broader than `@sme-suite/editor-content`.

That creates two problems:

- renderers do not share one canonical type model
- compiler guarantees are weaker than they appear

### 5. Structured slot templates are only loosely typed

Structured item templates allow `componentType` and `props` to be paired incorrectly because the two are not tied together by the type system.

## Target End State

The editor should have two canonical registries:

1. `ATOM_DEFINITIONS`
2. `SECTION_DEFINITIONS`

Everything else should be derived from those registries.

### Target outcomes

- one canonical owner for atom types and props
- one canonical owner for section variants, settings, slots, and default content
- node unions that narrow props/settings correctly from `componentType` and `variantId`
- inspector fields derived from definitions instead of maintained in separate maps
- public renderer, editor renderer, and SSR renderer using the same prop-mapping logic
- removal of unused or redundant registries and strategy layers

## Migration Principles

### Preserve runtime behavior first

The migration should not change user-facing editing behavior unless a bug is being fixed intentionally.

### Move ownership into `@sme-suite/editor-content`

Shared content definitions belong in `packages/editor-content`, not inside the web editor.

The web editor may add editor-only UI behavior, but not redefine the content model.

### Derive instead of duplicate

If the same data can be derived from a registry, do not store it in a second config object.

### Introduce runtime validation where it matters

This repo already uses TypeScript 5.9 and Zod 4. Use both.

- TypeScript should drive compile-time inference
- Zod should validate persisted and imported content at runtime

## Recommended Architecture

## 1. Atom Definitions

Create one typed atom-definition registry in `packages/editor-content`.

Each atom definition should own:

- `type`
- `label`
- `description`
- `icon`
- `component`
- `schema`
- `defaults`
- `fields`
- `mapProps`
- optional `editorComponent`

### Example shape

```ts
interface AtomDefinition<TSchema extends z.ZodTypeAny> {
  type: string;
  label: string;
  description: string;
  icon: LucideIcon;
  component: React.ComponentType<z.infer<TSchema>>;
  schema: TSchema;
  defaults: z.infer<TSchema>;
  fields: PropField<z.infer<TSchema>>[];
  mapProps: (input: unknown) => z.infer<TSchema>;
}
```

### Why this helps

- defaults are guaranteed to match the schema
- field definitions can reference real prop keys
- picker metadata comes from the same definition
- renderer mapping comes from the same definition
- structured templates can reuse the same prop type map

## 2. Section Definitions

Create one typed section-definition registry in `packages/editor-content`.

Each section definition should own:

- `variantId`
- `category`
- `name`
- `description`
- `component`
- `settingsSchema`
- `defaultSettings`
- `slots`
- optional `structuredSlots`
- `initialContent`
- optional editor metadata such as thumbnail

### Example shape

```ts
interface SectionDefinition<
  TSettings extends z.ZodTypeAny,
  TSlots extends readonly SlotDefinition[]
> {
  variantId: string;
  category: SectionCategory;
  name: string;
  description: string;
  component: React.ComponentType<any>;
  settingsSchema: TSettings;
  defaultSettings: z.infer<TSettings>;
  slots: TSlots;
  structuredSlots?: StructuredSlotDefinitions;
  initialContent: SectionInitialContent<TSlots>;
}
```

### Why this helps

- settings are variant-specific and validated
- allowed slot names are declared once
- slot orientation and accepted atom types live with the section
- new-section scaffolding no longer depends on a huge `if (variantId.startsWith(...))` function

## 3. Derived Node Types

Replace generic bag-style node props with discriminated mappings.

### Target direction

```ts
type AtomType = keyof typeof ATOM_DEFINITIONS;
type AtomPropsMap = {
  [K in AtomType]: z.infer<(typeof ATOM_DEFINITIONS)[K]["schema"]>;
};

type ComponentNode<K extends AtomType = AtomType> = BaseNode & {
  type: "COMPONENT";
  componentType: K;
  props: AtomPropsMap[K];
};
```

Do the same for sections:

```ts
type SectionVariantId = keyof typeof SECTION_DEFINITIONS;
type SectionSettingsMap = {
  [K in SectionVariantId]: z.infer<(typeof SECTION_DEFINITIONS)[K]["settingsSchema"]>;
};
```

This lets the compiler connect:

- `componentType` -> `props`
- `variantId` -> `settings`

## 4. Typed Structured Templates

Structured slot template nodes should be a discriminated union derived from atom definitions.

### Target direction

```ts
type StructuredTemplateNode = {
  [K in AtomType]: {
    templateKey: string;
    componentType: K;
    props: AtomPropsMap[K];
  };
}[AtomType];
```

This removes an entire class of invalid template definitions.

## 5. Derived Slot Prop Names

Stop maintaining manual slot-to-prop-name maps where possible.

Prefer a predictable convention:

- slot name: `body`
- prop name: `bodySlot`

Use template literal types for the type-level relationship and a tiny helper for runtime conversion.

## Migration Phases

## Phase 1: Canonicalize Shared Types

### Objective

Make `@sme-suite/editor-content` the only owner of page-editor content types.

### Changes

- move canonical `ComponentVariant`, `SectionCategory`, `BuilderNode`, `ComponentProps`, `SectionSettings`, and related helpers into `packages/editor-content`
- update the web editor to import those types instead of redefining them
- remove duplicate type declarations from `apps/web/src/features/page-editor/lib/types.ts`

### Deliverables

- one exported shared content-type surface
- no duplicated atom/section unions in the web editor

### Acceptance criteria

- the web editor compiles against shared types only
- `lib/types.ts` no longer redefines content-model unions already owned by `editor-content`

## Phase 2: Introduce Atom Definitions

### Objective

Replace fragmented atom metadata with one definition registry.

### Replace

- `ATOM_REGISTRY`
- `COMPONENT_PROP_SCHEMAS`
- picker defaults in `ComponentPicker`
- duplicated mapper logic in `AtomRenderer`
- duplicated mapper logic in `PublicRenderer`
- most of the atom-strategy metadata

### Changes

- create `ATOM_DEFINITIONS` in `packages/editor-content`
- define per-atom Zod schemas
- move defaults and fields into each atom definition
- derive `ATOM_REGISTRY` from `ATOM_DEFINITIONS`
- replace direct switch-based prop mapping with definition-based mapping

### Deliverables

- one atom registry with schema, defaults, fields, and renderer metadata
- shared `mapAtomProps()` implementation used everywhere

### Acceptance criteria

- editor preview, public preview, and SSR renderer all call the same atom prop-mapping path
- adding a new atom requires editing one registry entry, not several files

## Phase 3: Introduce Section Definitions

### Objective

Replace the section catalog split with one definition registry.

### Replace

- `SECTION_REGISTRY`
- `SECTION_CATALOG`
- `SECTION_VARIANT_GROUPS`
- `SLOT_PROP_MAPPINGS`
- `SLOT_ORIENTATIONS`
- `SLOT_ALLOWED_COMPONENTS`
- `createDefaultComponents()`

### Changes

- create `SECTION_DEFINITIONS` in `packages/editor-content`
- move variant metadata, settings schema, slots, structured slots, and initial content into each definition
- derive picker data, inspector settings UI, slot helpers, and new-section defaults from those definitions

### Deliverables

- one section registry that owns implementation and editor metadata
- no large variant-prefix-based scaffolding function

### Acceptance criteria

- creating a section uses only its section definition
- changing a slot or setting requires updating one section definition, not multiple maps

## Phase 4: Tighten Node Types

### Objective

Make nodes narrow correctly based on discriminators.

### Changes

- replace open `ComponentProps` and `SectionSettings` bags with derived maps
- update helpers and selectors to preserve narrowed types where possible
- add utility helpers like `getAtomDefinition(componentType)` and `getSectionDefinition(variantId)`

### Deliverables

- strongly typed `ComponentNode`
- strongly typed `SectionNode`

### Acceptance criteria

- `componentType === "button"` narrows `props` to button props
- `variantId === "hero-split"` narrows `settings` to hero-split settings

## Phase 5: Validate Persisted Content

### Objective

Use Zod to validate serialized page content and imported data.

### Changes

- create page-content schemas derived from atom and section definitions
- validate loaded content in persistence and renderer boundaries
- decide whether invalid stored content should be repaired, dropped, or surfaced as editor errors

### Deliverables

- runtime page-content validation
- clear failure behavior for invalid content

### Acceptance criteria

- malformed persisted content fails predictably
- invalid atom props/settings are surfaced explicitly instead of silently leaking through

## Phase 6: Remove Redundant Abstractions

### Objective

Delete layers that no longer provide value.

### Likely removals

- the current atom-strategy registry if its metadata is fully absorbed into atom definitions
- editor-local prop switches once shared mappers exist
- section helper maps once section definitions become canonical

### Acceptance criteria

- no dead registry or strategy layer remains
- the content model is understandable from the two canonical definition registries

## Recommended File Ownership

### `packages/editor-content`

Owns:

- atom definitions
- section definitions
- shared node and schema types
- shared prop and settings validation
- shared render mapping helpers
- typed default content builders

### `apps/web/src/features/page-editor`

Owns:

- Zustand store and mutations
- editor-only components
- editor-only rendering wrappers
- drag-and-drop behavior
- selection state
- inline editing behavior

It should consume shared definitions, not recreate them.

## Detailed Replacement Map

### Atom-related

- `packages/editor-content/src/atoms/index.ts`
  Replace hand-built registry with a derived export from `ATOM_DEFINITIONS`
- `packages/editor-content/src/rendering/map-props.ts`
  Replace switch with definition-based dispatch
- `apps/web/src/features/page-editor/lib/prop-schemas.ts`
  Remove after inspector fields are derived from atom definitions
- `apps/web/src/features/page-editor/components/ComponentPicker.tsx`
  Remove duplicated defaults and labels; derive from atom definitions and slot rules
- `apps/web/src/features/page-editor/components/AtomRenderer.tsx`
  Remove local mapper switch; call shared atom-definition mapping
- `apps/web/src/features/page-editor/components/PublicRenderer.tsx`
  Remove local mapper switch; call shared atom-definition mapping

### Section-related

- `packages/editor-content/src/sections/index.ts`
  Replace hand-built registry with a derived export from `SECTION_DEFINITIONS`
- `apps/web/src/features/page-editor/lib/section-catalog.ts`
  Replace with thin selectors over shared section definitions
- `apps/web/src/features/page-editor/components/SectionInspector.tsx`
  Remove `SECTION_VARIANT_GROUPS`; derive settings fields from section definitions
- `packages/editor-content/src/rendering/slots.ts`
  Remove global slot maps where section-specific slot metadata exists

## Implementation Order

Use this order to keep the refactor incremental and reviewable:

1. Canonicalize shared types
2. Migrate atoms to a single registry
3. Switch all renderers to shared atom definitions
4. Migrate sections to a single registry
5. Replace section creation and inspector logic
6. Add runtime validation
7. Delete redundant layers

Do not start by rewriting nodes and sections at the same time. Atom migration is the lower-risk first step and proves the pattern before section migration.

## Risks And Controls

### Risk: Large refactor with unclear breakpoints

Control:

- land phases independently
- keep runtime behavior unchanged during each phase
- avoid mixing atom and section migration in one PR

### Risk: Persisted page content becomes incompatible

Control:

- add schema parsing before changing serialization rules
- keep backward-compatibility adapters during rollout

### Risk: Editor UI loses flexibility

Control:

- keep `fields` metadata expressive enough for custom editors
- allow per-atom and per-section editor-only overrides without redefining the core content model

### Risk: Overengineering

Control:

- use two registries, not an abstract plugin framework
- prefer direct typed objects and helper functions over deep class hierarchies

## Non-Goals

This migration should not:

- redesign the page editor UX
- change persistence backends
- alter the drag-and-drop model
- introduce database migration commands
- convert the entire editor to code generation

## Success Criteria

The migration is successful when:

- adding a new atom requires one definition entry plus its component implementation
- adding a new section variant requires one definition entry plus its component implementation
- inspector forms are derived, not separately authored
- renderers share one prop-mapping path
- `componentType` and `variantId` narrow to real prop/settings shapes
- invalid structured-slot templates are rejected at compile time
- content-model types live in one package only

## Recommended First Commit

The first implementation commit should do only this:

1. Canonicalize shared types into `packages/editor-content`
2. Remove duplicate content-model type declarations from the web editor
3. Add a new atom-definition registry for one or two atoms as a pilot
4. Switch one renderer path to use the new atom-definition pattern

That keeps the migration small, proves the approach, and gives a reference implementation for the rest of the work.
