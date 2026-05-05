# Feature: Text Block Atom (Lexical Rich Text Editor)

## Overview
A new "Text Block" atom that uses Lexical as its rich text editing engine, enabling bold, italic, underline, links, lists, and headings inside a single inline-editable content block — replacing the need for multiple separate Text atoms for rich content.

## Requirements

### Functional Requirements
- [x] Rich text editing inline in the page editor via Lexical
- [x] Bold, italic, underline, strikethrough formatting
- [x] Heading (H2, H3) and paragraph block types
- [x] Ordered and unordered lists
- [x] Link support
- [x] Serialize/deserialize as JSON string in `content` prop
- [x] Public rendering from Lexical JSON → HTML
- [x] Themed styling using CSS variables (matching existing typography)

### Non-Functional Requirements
- Lexical editor only loaded in the editor (web app), not in editor-content package
- editor-content package only contains the pure rendering atom (HTML output)
- JSON serialization keeps content portable and undo/redo compatible

## Technical Design

### Content Storage
- `content` prop stores **Lexical JSON** serialized as a string (using `JSON.stringify(editor.getEditorState().toJSON())`)
- Public renderer reads the JSON and renders HTML without Lexical dependency

### Frontend (apps/web/src/features/page-editor/)
- `components/editable-text-block.tsx` — Lexical-powered inline editor wrapper
- `lib/atom-strategies/text-block-strategy.tsx` — Strategy registration

### Shared Package (packages/editor-content/)
- `atoms/TextBlockAtom.tsx` — Pure rendering component (JSON → HTML)
- Updated `definitions/atom-definitions.ts` — Schema, defaults, fields, mapProps
- Updated `types/variants.ts` — Add `'text-block'` to ComponentVariant

## Implementation Plan

### Phase 1: Core Atom & Rendering
- [x] Add `text-block` to ComponentVariant
- [x] Create TextBlockAtom in editor-content (JSON→HTML renderer)
- [x] Add Zod schema, defaults, fields, mapProps in atom-definitions
- [x] Update prop mappers and registry exports

### Phase 2: Editor Integration
- [x] Install Lexical dependencies in apps/web
- [x] Create editable-text-block.tsx with Lexical editor
- [x] Create text-block-strategy
- [x] Register in ATOM_STRATEGY_REGISTRY
- [x] Update atom-renderer for text-block type

### Phase 3: Slot Constraints
- [x] Add text-block to allowed components in body/header slots

## References
- Existing text atom: `packages/editor-content/src/atoms/TextAtom.tsx`
- Lexical docs: https://lexical.dev
- Strategy pattern: `apps/web/src/features/page-editor/lib/atom-strategies/`