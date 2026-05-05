# Domain Docs

How engineering skills should consume this repo's domain documentation when
exploring the codebase.

## Layout

This repo uses a single-context layout:

- `CONTEXT.md` at the repo root for project domain language.
- `docs/adr/` for architectural decision records.

If these files do not exist, proceed silently. The producer skills create them
lazily when terms or decisions are resolved.

## Before exploring, read these

- `PRODUCT.md` for product scope and feature intent.
- `DESIGN.md` for visual design, component usage, and UX consistency.
- `CONTEXT.md` if it exists.
- Relevant ADRs in `docs/adr/` if they exist.
- Area-specific docs such as `EDITOR.md` or `docs/features/*.md` when touching
  that part of the product.

## Use the glossary's vocabulary

When output names a domain concept in an issue title, refactor proposal,
hypothesis, or test name, use the term as defined in `CONTEXT.md` if it exists.
Do not drift to synonyms the glossary explicitly avoids.

If the concept is missing from the glossary, either reconsider whether the term
belongs in the product language or note the gap for `grill-with-docs`.

## Flag ADR conflicts

If output contradicts an existing ADR, surface the conflict explicitly rather
than silently overriding the decision.
