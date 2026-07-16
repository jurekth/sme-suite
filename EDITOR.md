# Page Editor

This document explains how the SME Suite page editor works as of the current
implementation. It is intended for agents and engineers changing editor
behavior, adding section variants, adding atoms, or debugging persistence.

## Core Idea

The editor is a visual builder for small-business pages. Users compose pages
from:

- **Sections**: layout containers such as heroes, navbars, feature grids,
  testimonials, media blocks, and footers.
- **Slots**: named regions inside a section, such as `content`, `actions`,
  `media`, `links`, or `brand`.
- **Atoms**: leaf content elements that render inside slots, such as `text`,
  `button`, `link`, `image`, or `video`.

The editable page is stored as a normalized document:

```ts
interface BuilderDocumentContent {
  rootOrder: string[];
  nodes: Record<string, BuilderNode>;
}
```

`rootOrder` contains root section IDs in page order. `nodes` contains every
section and atom by ID. Sections own slot arrays containing child node IDs.

## Main Packages

### `packages/editor-content`

This package is the content model and renderable component library. It defines:

- Canonical node types in `src/types/nodes.ts`.
- Atom registry, default props, atom creation, and atom prop types in
  `src/types/atom.ts`.
- Section registry, slot definitions, section creation, variant helpers, and
  slot constraints in `src/types/section.ts`.
- Shared render utilities, especially theme variable generation and slot prop
  naming, in `src/rendering`.
- Pure React atom and section components in `src/atoms` and `src/sections`.
- The portable rich text document model for blog content in `src/rich-text`:
  Zod schema, parse/serialize (with legacy plain-text fallback), plain-text and
  reading-time helpers, and the pure `RichTextContent` renderer. The
  `./rich-text` subpath export is deliberately React-free so non-React runtimes
  (the Hono server) can normalize content; `RichTextContent` is exported from
  the package root. The web app's Lexical editor converts to/from this model in
  `apps/web/src/features/blog/components/rich-text-editor/conversion.ts`.

The web app should consume these definitions rather than duplicating schemas.

### `apps/web/src/features/page-editor`

This is the interactive editor UI. It owns:

- The Zustand builder store in `lib/store.ts`.
- The editor route shell in `components/page-editor-route.tsx`.
- The editable canvas in `components/page-canvas.tsx`.
- The section/slot renderer in `components/section/section-renderer.tsx`.
- The atom renderer and atom-specific editors in `components/atom`.
- Persistence hooks in `hooks`.
- Page content parsing/serialization helpers in `lib/page-content.ts`.

## Node Model

Node discriminators are lowercase:

```ts
type NodeType = "section" | "atom";
```

A section node looks like:

```ts
interface SectionNode {
  id: string;
  type: "section";
  variantId: SectionVariantId;
  parentId: string | null;
  slotName: string | null;
  props: SectionProps;
  slots: Record<string, string[]>;
}
```

An atom node looks like:

```ts
interface AtomNode<T extends AtomType = AtomType> {
  id: string;
  type: "atom";
  atomType: T;
  parentId: string | null;
  slotName: string | null;
  templateKey?: string | null;
  props: AtomPropsOf<T>;
}
```

Use the shared type guards from `@sme-suite/editor-content`:

- `isSectionNode(node)`
- `isAtomNode(node)`
- `isContainerNode(node)`

## Section Registry

Sections are registered in `packages/editor-content/src/types/section.ts`.
The registry is grouped by section type and variant:

```ts
sectionRegistry.hero.centered
sectionRegistry.hero.split
sectionRegistry.navbar.centered
```

The public variant ID is built as `${type}-${variant}`. For example:

- `hero-centered`
- `hero-split`
- `hero-text-split`
- `navbar-centered`

Use helpers instead of string parsing in app code:

- `toVariantId(type, variant)`
- `fromVariantId(variantId)`
- `getRegistryEntry(variantId)`
- `getSectionVariantsForType(type)`
- `getSectionBaseProps(variantId)`
- `getSlotDefinitions(variantId)`
- `getSlotDefinition(variantId, slotName)`
- `canAcceptAtomInSlot(variantId, slotName, atomType)`

Each section entry can define:

- `component`: pure React section component.
- `defaultProps`: section props used when creating a section.
- `baseProps`: shared section props exposed by the section props editor.
- `label`: display label.
- `slots`: slot definitions.

A slot definition controls what the editor may add:

```ts
type SlotDefinition = {
  name: string;
  label?: string;
  accepts: readonly AtomType[];
  maxItems?: number;
  defaultAtoms?: readonly AtomSeed[];
};
```

`createSection(variantId, props?)` creates a section plus all default atoms for
its slots. It returns `{ section, atoms }`.

### Main Content Sections

Some sections own structured "main content" that lives in `section.props.content`
(not in slots/atoms). The editor exposes it via an **"Edit \<Content\>"** button in
the section toolbar (alongside Design/Edit), which opens a dedicated main-content
screen via `SectionMainContentEditor`. `getSectionMainContentEditor(variantId)`
returns the editor kind/label, or null when a section has no main content.

- `testimonials-grid` — `content: TestimonialsGridContent` (items, fields, columns,
  gap, align, variant). Resolved by `resolveTestimonialsGridOwnedPropsForRender`.
  Rendered by `TestimonialsList`; inline editing on canvas writes back to
  `section.props.content.items`.
- `features-cards` — `content: FeaturesCardsContent` (items, fields, columns, gap,
  align, variant). Resolved by `resolveFeaturesCardsOwnedPropsForRender`. Rendered
  by `CardsList`; inline editing writes back to `section.props.content.items`.
- `gallery-grid` / `gallery-slider` — `content: { images: SectionImageArrayItem[] }`.
  Resolved by `resolveGalleryGridOwnedPropsForRender` /
  `resolveGallerySliderOwnedPropsForRender` (these also read legacy `images` slot
  atoms for back-compat).
- `contact-form` — `content` is the form reference (`formId` in props; the form
  schema/settings are injected at render time — see Data-Bound Sections below).

The editor registers per-variant `sectionRenderers` in `editorPageAdapter`
(`section-renderer.tsx`) that resolve `content`, build a `renderField` for inline
editing (presigning image URLs on the canvas), and call
`renderDefault({ content, renderField })`. Public SSR mirrors this in
`apps/renderer` (`render.tsx`); the public web renderer mirrors it in
`public-page-renderer.tsx`. Pure section components render fallbacks when
`content` is absent.

The `testimonials` and `cards` **atoms** were removed when their content moved into
the section props. Do not re-introduce them.

### Data-Bound Sections

Some sections render live project data. They store a reference or query
description in props, never the data itself, so page documents cannot go
stale:

- `contact-form` stores a `formId`; the form schema/settings are injected at
  render time.
- `blog-posts` stores a `source` (`{ mode: "latest", count }` or
  `{ mode: "selected", postIds }`, normalized by
  `normalizeBlogSectionSource`). The rendering environment resolves it to
  `BlogPostPreview[]` with `resolveBlogSectionPosts` and injects a `posts`
  prop. Resolution only ever receives published posts, so drafts cannot leak;
  dangling selected IDs are skipped silently.

In the editor this injection happens through per-variant `sectionRenderers`
in `editorPageAdapter` (`section-renderer.tsx`), which fetch via ORPC and call
`renderDefault(extraProps)`. Public SSR must mirror this in `apps/renderer`
(see `applyFormRenderData`); the blog equivalent is pending alongside the
public `/blog` routes. Pure section components render placeholders when the
injected prop is `undefined`.

The `blog` section type is hidden from the add-section catalog when the
project's blog feature is disabled (`isProjectFeatureEnabled`), but existing
instances still render.

## Atom Registry

Atoms are registered in `packages/editor-content/src/types/atom.ts`.

Current atom types include:

- `badge`
- `text`
- `button`
- `divider`
- `link`
- `image`
- `icon`
- `video`
- `logo`

Each atom entry defines:

- `component`: pure React atom component.
- `defaultProps`: props used by `createAtom`.
- `label`: display label used in editor add controls.

Use:

- `createAtom(atomType, options?)`
- `getAtomEntry(atomType)`
- `ATOM_REGISTRY`

## Store

The editor store lives in
`apps/web/src/features/page-editor/lib/store.ts`.

It uses:

- Zustand for state.
- Immer for mutable-style updates.
- Zundo for undo/redo history.

The state shape is:

```ts
interface BuilderState {
  branding: Branding;
  page: {
    rootOrder: string[];
    nodes: Record<string, BuilderNode>;
    selectedNodeId: string | null;
    hoveredNodeId: string | null;
  };
}
```

Important actions:

- `selectNode(nodeId | null)`: selects a section or atom.
- `setHoveredNode(nodeId | null)`: stores hover state.
- `updateProps(nodeId, data)`: patches section props or atom props.
- `updateSettings(nodeId, data)`: deprecated alias for `updateProps`.
- `swapSectionVariant(sectionId, newVariantId)`: changes only the section
  `variantId`; props and slots are preserved.
- `addSectionToPage(createdSection, insertIndex?)`: inserts a created section
  and its atoms into the page.
- `addNode(parentId, slotName, node, index?)`: inserts an atom into a slot after
  validating slot constraints.
- `moveNode(payload)`: moves an atom between slots or reorders it.
- `removeNode(nodeId)`: deletes a node and descendants.
- `setPage(nodes, rootOrder)`: hydrates the editor with a whole document.
- `setBranding(partialBranding)`: patches branding state.
- `reorderRootSections(newOrder)`: replaces root section order.
- `duplicateSection(sectionId)`: deep-copies a section and descendants.
- `resetSection(sectionId)`: recreates section defaults for the same variant.
- `resetToDefault()`: resets the page document to the mock initial hero.

Selector hooks:

- `useNode(nodeId)`
- `useSelectedNode()`
- `useRootOrder()`
- `useBranding()`
- `useSlotChildIds(parentId, slotName)`
- `useTemporalStore(selector)`

Zundo currently tracks page content only: `rootOrder` and `nodes`. Selection,
hover state, and branding are not included in the undo history partial.

## Editor Route

`components/page-editor-route.tsx` is the editor shell.

It:

- Reads `projectId` and `pageId` from TanStack Router params.
- Initializes document persistence with `useEditorDocumentPersistence`.
- Initializes branding persistence with `useBrandingPersistence`.
- Owns viewport mode: `desktop`, `tablet`, or `mobile`.
- Owns document scope: `page`, `header`, or `footer`.
- Renders the site header toolbar.
- Renders the sidebar, canvas, editor windows, and floating window.
- Renders public header/footer documents around the editable page when editing
  page scope.

When document scope changes, the route saves the current scope, clears
selection, then hydrates the requested scope through the persistence hook.

## Editable Rendering Flow

The editable renderer starts at `PageRenderer` in
`components/section/section-renderer.tsx`.

Flow:

1. `PageRenderer` reads `rootOrder`.
2. Each root ID renders through `SectionRenderer`.
3. `SectionRenderer` reads the section node from the store.
4. It resolves the section component with `getRegistryEntry(section.variantId)`.
5. It creates one `SlotRenderer` per slot in `section.slots`.
6. Slot renderers are injected as props named by `getSlotPropName`, for example
   `actions` becomes `actionsSlot`.
7. The section component renders those slot props inside its layout.
8. `SlotRenderer` renders each child ID through `SlotChildRenderer`.
9. Atom children render through `AtomRenderer`.

The section components in `packages/editor-content/src/sections` are pure
layout components. They should not know about the builder store. They receive
slot React nodes and props.

## Slot Add Controls

`SlotRenderer` uses `SlotAddControl` for adding atoms:

- Empty slots show an add placeholder.
- Compact slots such as `actions`, `links`, and `utilityLinks` show a compact
  plus button.
- Populated slots get a compact add button appended after existing children
  while the slot is not full.
- The popover options come from the slot definition's `accepts` list.
- Adding an atom calls `createAtom`, then `addNode`, then selects the new atom.

The store enforces the same constraints with `getSlotDefinition` and
`canAcceptAtomInSlot`, so UI controls and store writes share the same rules.

## Atom Rendering and Editing

The editable atom renderer lives in
`components/atom/atom-renderer.tsx`.

It:

- Reads the atom node by ID.
- Selects the node on click.
- Adds builder-only hover and selection styling.
- Uses inline editing for `text` and for repeatable fields in main-content
  sections (testimonials, cards) via section renderers.
- Fetches presigned media URLs for `image`, `video`, and repeatable image
  fields.
- Falls back to `ATOM_REGISTRY[node.atomType]` for simple atoms.

Atom property editors live in `components/atom/atom-editors`.

`PageEditorAtomEditorWindow`:

- Opens when the selected node is an atom.
- Anchors to the DOM element with `data-node-id`.
- Looks up the editor component in `atomEditorRegistry`.
- Calls `updateProps` through typed helper functions.
- Provides close and delete actions.

The floating window itself is controlled by `useFloatingWindowController` and
`SingletonFloatingWindow`.

## Section Editing

Section selection is handled by `SectionRenderer`.

Selected or hovered sections show a floating section toolbar with:

- **Design**: `SectionDesignEditor`, which shows variants for the same section
  type and calls `swapSectionVariant`.
- **Edit**: `SectionPropsEditor`, which exposes shared section props declared
  in the registry entry's `baseProps`.
- **Delete**: calls `removeNode(sectionId)`.

Section variant swaps are intentionally non-destructive. The store changes only
`variantId`, preserving `props` and `slots` so users can try alternate layouts
without losing content.

## Public Rendering Flow

Published/preview rendering lives in
`components/public-page-renderer.tsx`.

It accepts a builder document and branding, then:

1. Wraps content in `PublicThemeRoot`.
2. Applies CSS variables from `generateThemeVariables(branding)`.
3. Iterates `rootOrder`.
4. Renders sections through the same `getRegistryEntry` path.
5. Renders slots from `getSlotDefinitions(variantId)` where available.
6. Renders atoms through `ATOM_REGISTRY`.
7. Resolves media URLs for image/video atoms and repeatable image fields.

Public rendering does not include editor UI, add controls, selection state, or
floating windows.

`PublicSiteRenderer` can combine a shared header document, a page document, and
a shared footer document.

## Branding and Theming

The editor stores branding in `state.branding`.

`PageCanvas` is the theme isolation boundary between builder chrome and user
content. It:

- Uses `useThemeRef` to apply CSS variables to the canvas element.
- Applies theme classes such as `bg-theme-background`, `text-theme-foreground`,
  and `font-theme-body`.
- Controls preview width for desktop/tablet/mobile modes.

Public rendering uses `generateThemeVariables(branding)` directly on the public
theme root.

Pure atoms and sections should use theme-aware classes and shared section
surface helpers from `packages/editor-content`. Avoid coupling them to editor
state or builder-only CSS.

## Persistence

The editor document persistence hook is
`hooks/use-editor-document-persistence.ts`.

It supports three scopes:

- `page`: stored through `orpc.page.update`.
- `header`: stored through `orpc.siteLayout.upsert` with slot `header`.
- `footer`: stored through `orpc.siteLayout.upsert` with slot `footer`.

The hook:

- Loads page content with `usePage`.
- Loads header/footer content with `siteLayout.getAll`.
- Parses stored content through `parsePageContent` and `parseBuilderDocument`.
- Hydrates the builder store with `setPage`.
- Keeps per-scope document refs for `page`, `header`, and `footer`.
- Auto-saves after a delay when the active scope's document changes.
- Clears temporal undo/redo history after hydration.
- Falls back to `resetToDefault` for a brand-new empty page document.

Page content is serialized as:

```ts
{
  page: {
    rootOrder,
    nodes,
  }
}
```

Header and footer layout content is stored as the raw builder document:

```ts
{
  rootOrder,
  nodes,
}
```

Database migration commands must never be run by agents. If persistence schema
changes are required, edit the code and provide migration instructions for the
user to run manually.

## Adding a New Atom

1. Create the pure atom component in `packages/editor-content/src/atoms`.
2. Export it from `packages/editor-content/src/atoms/index.ts`.
3. Add an entry to `atomRegistry` in `src/types/atom.ts` with component,
   default props, and label.
4. Add or update prop types as needed.
5. Add an atom editor in
   `apps/web/src/features/page-editor/components/atom/atom-editors`.
6. Register it in `atomEditorRegistry`.
7. Add the atom type to any section slots that should accept it.
8. If the atom needs media URL resolution or inline editing, update editable
   and public renderers.

Keep pure atom components independent of the builder store.

## Adding a New Section Variant

1. Create the pure section component under
   `packages/editor-content/src/sections/<type>`.
2. Export it from that section folder and from `sections/index.ts`.
3. Add a `defineSectionEntry` to `sectionRegistry`.
4. Define `defaultProps`.
5. Define `baseProps` for shared controls such as `fullHeight`,
   `sectionSpacingTop`, or `sectionSpacingBottom`.
6. Define `slots`, including `accepts`, `maxItems`, and optional
   `defaultAtoms`.
7. Use slot prop names in the component, such as `contentSlot`,
    `actionsSlot`, or `mediaSlot`.
8. Verify the section works in editable rendering and public rendering.

Section components should render sensible fallbacks when slot props are absent,
but the editor normally injects slot props for every slot in the section node.

## Common Debugging Checks

- If an atom cannot be added, check the section slot definition's `accepts` and
  `maxItems`.
- If a section does not render, check `variantId`, `fromVariantId`, and
  `getRegistryEntry`.
- If a slot is missing, check the section node's `slots` object and the section
  component's `*Slot` prop name.
- If public output differs from editor output, compare `AtomRenderer` special
  cases with `PublicAtomRenderer` special cases.
- If edits disappear when switching scope, inspect
  `useEditorDocumentPersistence` per-scope document refs and local draft state.
- If undo/redo behaves unexpectedly, remember that only page `rootOrder` and
  `nodes` are tracked by the temporal store.

## Important Constraints

- `@sme-suite/editor-content` is the source of truth for node, atom, section,
  slot, and branding types.
- Do not duplicate API contracts or content schemas in `apps/web`.
- Store writes must validate slot constraints through shared registry helpers.
- Pure content components must not import the editor store.
- Builder UI can add wrappers, overlays, popovers, and selection affordances;
  public rendering must not.
- Avoid destructive section variant swaps. Preserve content unless a user
  explicitly deletes or resets it.
- Do not run Drizzle or database migration commands from agent sessions.
