# Multilanguage Website Content: Problem Statement and Scope

## Purpose

This document describes the problem space for adding multilanguage support to user websites in `sme-suite`. It is intended as a handoff note for another AI or engineer to review the approach, challenge assumptions, and judge the architectural direction before implementation begins.

The goal is not to prescribe one final implementation in detail. The goal is to frame the decision clearly.

## Product Context

`sme-suite` is a website builder for small businesses. Users create sites/pages with a visual editor. Page content is stored as a normalized node tree with:

- `rootOrder`
- `nodes`
- `SECTION` nodes with `slots`
- `COMPONENT` nodes with `props`

Today, text-bearing props are generally modeled and consumed as plain strings.

Examples include:

- `content`
- `label`
- `title`
- `excerpt`
- `alt`

## Current Technical Context

Relevant observations from the current codebase:

- Page content is stored in a `jsonb` column, which is structurally flexible.
- API contracts currently accept page content as `unknown` / loosely typed JSON.
- The page editor and renderer assume many translatable props are strings.
- The builder state is normalized and slot-based, which is good for editing and rendering.

This means the database is not the main constraint. The main constraint is the editor and renderer type model.

## Core Problem

We want users to publish websites in multiple languages.

The main design question is:

Should multilingual support be modeled as:

1. One shared node tree with localized field values
2. A separate node tree per locale
3. A hybrid model with a shared tree and selective per-locale overrides

Each option has real tradeoffs.

## Initial Idea Under Consideration

The initial proposal was to save translatable content as a map of language to content, for example:

```json
{ "de": "mein text", "en": "my text" }
```

Applied directly to node props, that would look like:

```json
{
  "id": "text-heading",
  "type": "COMPONENT",
  "componentType": "text",
  "props": {
    "as": "heading",
    "content": {
      "de": "Ihre lokale Baeckerei",
      "en": "Your local bakery"
    }
  }
}
```

This is conceptually simple, but it has implications for typing, editor behavior, fallbacks, validation, and rendering.

## Why This Is Not a Trivial Decision

The implementation choice affects:

- editor UX
- publish/render logic
- route structure
- fallback behavior
- SEO metadata
- content completeness checks
- future translation workflows
- type safety in the page builder

The wrong model can create permanent complexity in the content system.

## Main Options

### Option A: Shared Node Tree, Localized Fields

Store one page structure and localize only user-facing values.

Example:

```json
{
  "page": {
    "rootOrder": ["section-hero"],
    "nodes": {
      "section-hero": {
        "id": "section-hero",
        "type": "SECTION",
        "variant": "hero-centered",
        "settings": {
          "alignment": "left"
        },
        "slots": {
          "body": ["text-heading", "button-cta"]
        }
      },
      "text-heading": {
        "id": "text-heading",
        "type": "COMPONENT",
        "componentType": "text",
        "props": {
          "as": "heading",
          "content": {
            "de": "Ihre lokale Baeckerei",
            "en": "Your local bakery"
          }
        }
      },
      "button-cta": {
        "id": "button-cta",
        "type": "COMPONENT",
        "componentType": "button",
        "props": {
          "label": {
            "de": "Jetzt bestellen",
            "en": "Order now"
          },
          "href": {
            "de": "/kontakt",
            "en": "/en/contact"
          },
          "variant": "primary"
        }
      }
    }
  }
}
```

#### Strengths

- One structure to maintain
- Sections stay in sync across languages
- Simpler publishing model
- Easier fallback to default locale
- Better default fit for a website builder where most pages share layout across languages

#### Weaknesses

- Requires the renderer/editor to resolve localized values everywhere
- Some fields are no longer strings and become structured objects
- Can be awkward when a language genuinely needs a different layout or different section ordering
- More type churn in existing `ComponentProps`

### Option B: Separate Page Tree Per Locale

Store a full page document for each locale.

Example:

```json
{
  "locales": {
    "de": {
      "page": {
        "rootOrder": ["section-hero"],
        "nodes": {}
      }
    },
    "en": {
      "page": {
        "rootOrder": ["section-hero"],
        "nodes": {}
      }
    }
  }
}
```

#### Strengths

- Maximum flexibility per language
- Different section order, different sections, different layout allowed
- Easier mental model inside renderer once a locale is selected

#### Weaknesses

- Structural drift between locales
- Harder synchronization when sections are added/removed
- Higher editor complexity
- More duplication in stored content
- Harder translation completeness tracking

### Option C: Hybrid

Keep one shared structure, but allow limited per-locale overrides only where needed.

Possible examples of overrides:

- translatable props
- localized slug
- localized SEO
- optional locale-specific section visibility
- optional locale-specific link targets

This is the most nuanced option and may be the best long-term design, but it also requires the clearest rules.

## Key Constraint From the Existing Code

The codebase currently models many props as strings. A broad replacement of `string` with `string | localized-object` will ripple through:

- builder state types
- prop mapping
- text editing UI
- button/link editing
- image alt editing
- preview/public rendering

So even though the database can store any shape, the decision should optimize for type clarity and implementation safety in the editor.

## Likely Default Recommendation

The most practical default for this product appears to be:

### Shared node tree with localized fields

Reasoning:

- Most small-business sites will want the same page structure in every language.
- Keeping structure shared avoids sync problems across locales.
- Missing translations can fall back to the default locale.
- It aligns with the product need better than per-locale duplicated trees.

However, this recommendation should be challenged on one specific point:

If the product expects many users to customize layout significantly per locale, then a pure shared-tree model may be too restrictive.

## Suggested Scope for Phase 1

The scope should stay narrow.

### In scope

- Project-level locale settings
- Default locale
- Supported locales list
- Fallback locale behavior
- Localized text props in page nodes
- Localized SEO fields
- Locale-aware page rendering and preview
- Translation completeness detection

### Out of scope for Phase 1

- Automatic translation
- Translation memory
- Approval workflows
- Version comparison between locales
- Locale-specific layout divergence
- Full editorial workflow for translators

## Questions the Reviewing AI Should Judge

The reviewing AI should evaluate the following:

1. Is the shared-tree model the right default for this product?
2. Which fields should be localizable in Phase 1?
3. Should links like `href` be localizable from the start, or only text-bearing props?
4. What is the cleanest type shape for localized values?
5. How should fallback resolution work in editor and published rendering?
6. How should missing translations be represented?
7. Should localized SEO and slugs live inside page content or outside it?
8. Is a hybrid override model worth introducing now, or should it wait?
9. What is the minimum implementation path that preserves type safety?

## Evaluation Criteria

The chosen approach should be judged against:

- low editorial confusion
- low structural drift
- good type safety
- minimal renderer complexity
- minimal migration risk
- good fallback behavior
- room for future translation tooling

## Non-Goals

This work is not trying to solve all internationalization concerns in the product UI itself. It is specifically about multilingual content for user websites, not admin/dashboard translation.

## Working Assumption

The current working assumption is:

- Dashboard UI language and website content language are separate concerns.
- This decision is about website content modeling.
- The safest first implementation is likely one shared page tree with localized field values and fallback to the default locale.

## Deliverable Expected From the Reviewing AI

The reviewing AI should return:

1. A recommended content model
2. The main tradeoffs and risks
3. Whether the initial language-map idea is sufficient
4. A suggested Phase 1 scope
5. Any better alternative that fits this codebase more cleanly

## Implementation Plan

This section assumes the chosen approach is:

- one shared page node tree
- localized user-facing string fields only
- page-level locale metadata for slug and SEO
- resolved plain-string tree before rendering

The plan is structured to preserve backward compatibility with existing pages that only contain plain strings.

### Phase 0: Define the Contract

Before editing runtime code, define the canonical data model and compatibility rules.

#### Decisions to lock in

- Existing plain strings remain valid
- Localized fields are only supported on an allowlist of props
- Fallback order is `requested locale -> project default locale -> plain string default`
- Renderer never consumes localized objects directly
- Slugs and SEO live outside node props

#### Prop allowlist for Phase 1

The initial localizable props should be:

- `content`
- `label`
- `title`
- `excerpt`
- `alt`
- `placeholder`
- `helpText`

Not included in Phase 1:

- `href`
- layout/settings fields
- color/style props

### Phase 1: Add Shared Types and Resolver Utilities

Create a shared utility module for localized values and resolution.

Suggested location:

- `apps/web/src/features/page-editor/lib/i18n.ts`

If the same logic will be needed by both editor and shared packages, promote it into a workspace package later. For now, keep scope small.

#### Types to introduce

```ts
export type LocaleCode = string;

export interface LocalizedString {
  __localized: true;
  values: Record<LocaleCode, string>;
}

export type LocalizedStringInput = string | Record<string, string> | LocalizedString;

export type LocalizablePropKey =
  | "content"
  | "label"
  | "title"
  | "excerpt"
  | "alt"
  | "placeholder"
  | "helpText";
```

#### Utility functions

```ts
export function isLocalizedString(value: unknown): value is LocalizedString;
export function parseLocalizedString(value: unknown, key?: string): string | LocalizedString;
export function resolveLocale(
  value: string | LocalizedString | undefined,
  locale: string,
  fallbackLocale: string
): string;
export function setLocalizedValue(
  current: string | LocalizedString | undefined,
  locale: string,
  nextValue: string
): LocalizedString;
```

#### Important implementation detail

If the persisted wire format remains a bare locale map like:

```json
{ "de": "...", "en": "..." }
```

then parsing must only occur for known localizable prop keys. Do not globally interpret arbitrary objects as localized strings.

### Phase 2: Extend Page Content Types

Update the page editor types to support localized values only where needed.

Primary file:

- `apps/web/src/features/page-editor/lib/types.ts`

Related file:

- `packages/editor-content/src/types/props.ts`

#### Minimal type change

Do not change every prop to `unknown`. Keep the existing shape but widen only the localizable fields:

```ts
type LocalizedPropValue = string | LocalizedString;

export interface ComponentProps {
  content?: LocalizedPropValue;
  title?: LocalizedPropValue;
  excerpt?: LocalizedPropValue;
  label?: LocalizedPropValue;
  alt?: LocalizedPropValue;
  placeholder?: LocalizedPropValue;
  helpText?: LocalizedPropValue;

  href?: string;
  as?: "heading" | "paragraph" | "eyebrow";
  // ...rest unchanged
}
```

This keeps structural props stable and limits churn.

### Phase 3: Add Project Locale Settings

Project settings need locale configuration so resolution has a source of truth.

Primary file:

- `packages/db/src/schema/settings.ts`

Related contract files:

- `packages/api/src/routers/project.ts`

#### Fields to add

```ts
i18n?: {
  defaultLocale: string;
  locales: string[];
}
```

Optional later:

- `fallbackLocale`

For Phase 1, fallback can simply be `defaultLocale`.

#### Backward compatibility

Existing projects without `i18n` should behave as:

```ts
{
  defaultLocale: "en",
  locales: ["en"]
}
```

Pick a product-level default and keep it consistent.

### Phase 4: Add Page-Level Locale Metadata

Keep routing and SEO out of node props.

The current page content shape should be extended from:

```ts
interface PageContent {
  page: {
    rootOrder: string[];
    nodes: Record<string, BuilderNode>;
  };
  branding: Branding;
}
```

to something like:

```ts
interface LocalizedPageMeta {
  slug?: string;
  seo?: {
    title?: string;
    description?: string;
  };
}

interface PageContent {
  page: {
    rootOrder: string[];
    nodes: Record<string, BuilderNode>;
  };
  branding: Branding;
  locales?: Record<string, LocalizedPageMeta>;
}
```

This is additive and does not require a database migration because the column is already `jsonb`.

### Phase 5: Normalize Content on Read/Write

All persistence boundaries should normalize localized values.

Primary file:

- `apps/web/src/features/page-editor/hooks/usePagePersistence.ts`

#### On load

- Read raw page content from API
- Walk the node tree
- For allowlisted localizable props only:
  - leave plain strings as strings
  - parse locale maps into `LocalizedString`
- Initialize the builder store with the parsed tree

#### On save

- Walk the builder state before mutation
- Serialize `LocalizedString` back to wire format
- Leave plain strings unchanged

This keeps runtime/editor semantics clean while maintaining compact persistence.

### Phase 6: Resolve the Page Before Rendering

Introduce a resolver that converts a localized page tree into a plain-string page tree.

Suggested location:

- `apps/web/src/features/page-editor/lib/resolve-page-for-locale.ts`

#### Function shape

```ts
export function resolvePageForLocale(
  nodes: Record<string, BuilderNode>,
  locale: string,
  fallbackLocale: string
): Record<string, BuilderNode>;
```

The output should contain only plain strings for localizable props.

#### Important rule

Do not mutate the original nodes object. Return a cloned resolved tree.

#### Consumers to update

- `apps/web/src/features/page-editor/components/PublicRenderer.tsx`
- any preview route / public page loader that renders page content

Once this exists, `PublicRenderer` can stay nearly unchanged because it only sees strings.

### Phase 7: Centralize Prop Mapping

There is duplicated prop mapping logic today.

Files involved:

- `apps/web/src/features/page-editor/components/AtomRenderer.tsx`
- `apps/web/src/features/page-editor/components/PublicRenderer.tsx`
- `packages/editor-content/src/rendering/map-props.ts`

#### Goal

Move locale-sensitive resolution out of renderer components and into a shared flow:

1. Parse localized values when loading editor state
2. Resolve page to plain strings before public rendering
3. Reuse a single prop-mapping implementation where possible

This reduces the chance of one renderer resolving localized text differently from another.

### Phase 8: Update Editor Inputs

The editor is the only part of the system that should manipulate localized values directly.

Files likely involved:

- `apps/web/src/features/page-editor/components/EditableText.tsx`
- field editors used for button labels, image alt text, form placeholders, etc.
- sidebar controls or floating menu controls for selected nodes

#### Editor behavior

- Single-locale projects behave exactly as today
- Multi-locale projects expose current-locale value for localizable fields
- Editing a localizable field in locale `de` updates only `values.de`
- Adding/removing sections still affects the shared structure only

#### Required UI state

The editor needs an active content locale separate from any dashboard UI language.

Suggested location for current locale state:

- project/page editor local state first
- promote to store only if needed broadly

### Phase 9: Add Translation Completeness Checks

Completeness should be derived, not stored.

Suggested location:

- `apps/web/src/features/page-editor/lib/get-translation-completeness.ts`

#### Function shape

```ts
export interface MissingTranslation {
  nodeId: string;
  propKey: string;
  locale: string;
}

export function getMissingTranslations(
  nodes: Record<string, BuilderNode>,
  locales: string[]
): MissingTranslation[];
```

Phase 1 can keep this read-only:

- no blocking validation
- no publish restriction
- no approval workflow

But exposing this data will help authors understand coverage.

### Phase 10: Route and Preview Integration

Published pages and previews will need locale-aware metadata lookup.

Likely touch points:

- preview routes in `apps/web/src/routes/_authenticated/project.$projectId/preview.*.tsx`
- public render/load path in server or renderer-facing routes

#### Scope for Phase 1

- Use shared node tree for all locales
- Resolve slug/SEO from `content.locales?.[locale]`
- If locale metadata is missing, fall back to default locale

The exact published URL strategy can be added separately if not already decided.

### Migration Strategy

No DB migration is required for page content.

#### Existing pages

Existing pages should continue to load unchanged because:

- plain strings remain valid
- `locales` metadata is optional
- missing `i18n` settings can fall back to a single default locale

#### First localized edit

When a user edits a field in a non-default locale for the first time:

- convert the field from plain string to `LocalizedString`
- copy the existing plain string into the default locale value
- write the edited locale value alongside it

Example:

```ts
"Button"
```

becomes:

```ts
{
  __localized: true,
  values: {
    en: "Button",
    de: "Schaltflaeche"
  }
}
```

### Order of Implementation

Recommended order:

1. Add `i18n` settings type
2. Add localized string utility module
3. Widen `ComponentProps` localizable fields
4. Add page-content locale metadata type
5. Normalize page load/save in `usePagePersistence`
6. Add `resolvePageForLocale`
7. Update public preview/render path to use resolved nodes
8. Update editor controls for active locale editing
9. Add completeness utility
10. Add optional UI affordances for missing translations

### Testing Strategy

Minimum test coverage should include:

- plain string remains unchanged after parse/serialize roundtrip
- localized wire map parses correctly for allowlisted props
- `resolveLocale` falls back correctly
- `resolvePageForLocale` produces plain strings only
- mixed pages with plain + localized props render without regression
- first localized edit converts a string into localized structure correctly

If there is no current automated coverage around page content utilities, add focused unit tests around the new helpers first.

### Main Risks

#### Risk 1: Ambiguous wire parsing

If bare objects are interpreted as localized strings without a prop allowlist, non-localized objects may be misread.

Mitigation:

- parse only known localizable prop keys

#### Risk 2: Type leakage into renderer

If localized objects reach atom components, rendering code will become inconsistent and brittle.

Mitigation:

- always resolve page content before renderer use

#### Risk 3: Editor churn

Many editor controls assume string values today.

Mitigation:

- convert controls incrementally
- centralize field read/write helpers

#### Risk 4: Hidden missing translations

Silent fallback is good for end users but can hide incomplete content from editors.

Mitigation:

- add derived completeness reporting even if it is non-blocking

### Definition of Done for Phase 1

Phase 1 is complete when:

- projects can define supported locales and a default locale
- existing pages still work without migration
- selected props can store localized values
- editor can edit localized values for the active content locale
- preview/public rendering receives plain resolved strings
- page slug/SEO can vary by locale
- missing locale values fall back to default locale
