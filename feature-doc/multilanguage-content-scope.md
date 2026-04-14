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
