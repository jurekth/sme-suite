# Feature: Link Navigation (Page & URL Links)

## Overview
Extend the Link atom to support two link types: **URL** (external/custom URL) and **Page** (internal page within the same project). Users can switch between modes in the properties panel and select a page from a dropdown when using Page mode.

## Requirements

### Functional Requirements
- [x] Add `linkType` field to ComponentProps: `'url' | 'page'`
- [x] Add `pageId` field to ComponentProps for page links
- [x] Add `pageSlug` field to ComponentProps (denormalized for rendering)
- [x] Update editor-panels link property schema with link type switcher
- [x] When linkType is 'page', show a page selector dropdown populated via `orpc.page.getAll`
- [x] When a page is selected, store both `pageId` and `pageSlug`
- [x] When linkType is 'url', show the existing URL text input
- [x] Update mapLinkProps to resolve page links to `/<slug>` URLs
- [x] Update PublicRenderer mapResolvedPropsToAtom for page links
- [x] Update link-strategy default props

### Non-Functional Requirements
- Page list fetched from existing API (no new endpoints)
- Page slug cached/stored at edit time so rendering works without API calls
- Backward compatible: existing links without linkType default to 'url'

## Technical Design

### ComponentProps Changes
```ts
linkType?: 'url' | 'page';  // defaults to 'url' if absent
pageId?: string;             // ID of the selected page
pageSlug?: string;            // slug stored at edit time for rendering
```

### Data Flow
1. User selects Link component -> Properties panel shows linkType toggle
2. If 'url': existing href text input
3. If 'page': page selector dropdown (fetched via orpc.page.getAll)
4. On page select: store `pageId`, `pageSlug`, and auto-set `href` to `/<slug>` or `/{slug}`
5. At render time: mapLinkProps uses `pageSlug` when `linkType === 'page'`

### Files Modified
- `packages/editor-content/src/types/props.ts` - add linkType, pageId, pageSlug
- `packages/editor-content/src/atoms/LinkAtom.tsx` - no change (receives resolved href)
- `packages/editor-content/src/rendering/map-props.ts` - update mapLinkProps
- `apps/web/src/features/page-editor/lib/types.ts` - add linkType, pageId, pageSlug to ComponentProps
- `apps/web/src/features/page-editor/lib/atom-strategies/link-strategy.tsx` - update default props
- `apps/web/src/features/page-editor/components/editor-panels.tsx` - add link type switcher + page picker
- `apps/web/src/features/page-editor/components/PublicRenderer.tsx` - update link case in mapResolvedPropsToAtom

## References
- Existing pages API: `packages/api/src/routers/page.ts`
- Page list usage: `apps/web/src/routes/_authenticated/project.$projectId/pages.tsx`