# Page Editor Architecture Guide

This document provides a comprehensive overview of the page editor system in SME Suite. It covers state management, component architecture, theming, and data flow patterns.

## Table of Contents

1. [Overview](#overview)
2. [File Structure](#file-structure)
3. [State Management](#state-management)
4. [Type System](#type-system)
5. [Component Architecture](#component-architecture)
6. [Atom Strategy Pattern](#atom-strategy-pattern)
7. [Editor Content (Atoms & Sections)](#editor-content-atoms--sections)
8. [Theming System](#theming-system)
9. [Data Flow](#data-flow)
10. [Section Picker](#section-picker)
11. [Adding New Components](#adding-new-components)

---

## Overview

The page editor is a visual website builder that allows users to construct pages using:

- **Sections**: Container components with predefined layouts (Hero, Features, CTA, etc.)
- **Atoms**: Leaf components that hold actual content (Text, Button, Image, Form Fields, etc.)
- **Slots**: Named content areas within sections that hold atoms

**Key Principles:**
- Normalized flat state for O(1) lookups
- Slot-based content composition
- CSS variable theming for live updates
- Registry pattern for extensibility
- Atom Strategy Pattern for editor behavior
- Undo/redo built-in

---

## File Structure

### Core Editor (`apps/web/src/features/page-editor/`)

```
page-editor/
├── components/
│   ├── page-editor-route.tsx      # Main route, layout structure
│   ├── page-editor-sidebar.tsx    # Left sidebar navigation
│   ├── page-canvas.tsx             # Themed container with CSS vars
│   ├── section-renderer.tsx        # Core rendering (sections, slots, atoms)
│   ├── atom-renderer.tsx           # Renders atomic components
│   ├── component-picker.tsx        # UI for picking components to add
│   ├── section-picker-dialog.tsx   # Add new sections dialog
│   ├── section-picker-popover.tsx  # Section picker popover
│   ├── sections-panel.tsx          # Section list in sidebar
│   ├── branding-panel.tsx          # Theme/branding editor
│   ├── floating-menu/               # Context menu for components
│   │   ├── floating-menu.tsx
│   │   ├── floating-menu-base.tsx
│   │   ├── floating-nav-menu.tsx
│   │   └── singleton-floating-window.tsx
│   ├── prop-editor/                # Property editor input components
│   │   ├── boolean-input.tsx
│   │   ├── button-group-input.tsx
│   │   ├── color-input.tsx
│   │   ├── debounced-input.tsx
│   │   ├── icon-search-input.tsx
│   │   ├── link-type-switcher-input.tsx
│   │   ├── number-input.tsx
│   │   ├── page-select-input.tsx
│   │   ├── select-input.tsx
│   │   └── slider-input.tsx
│   ├── editable-text.tsx           # Inline editing wrapper for text
│   ├── public-renderer.tsx         # Public-facing page renderer
│   ├── section-inspector.tsx       # Section properties inspector
│   ├── property-field-renderer.tsx  # Property field renderer
│   ├── structured-slot-item.tsx     # Structured slot item renderer
│   ├── theme-wrapper.tsx           # Theme preview wrapper
│   ├── editor-panels.tsx           # Properties panel
│   └── toolbar.tsx                # Top toolbar
├── hooks/
│   ├── use-theme-ref.ts            # CSS variable injection hook
│   ├── use-page-persistence.ts     # Auto-save/load from server
│   ├── use-floating-window.ts      # Floating window controller hook
│   └── use-page.ts                 # Page data fetching hooks
├── lib/
│   ├── store.ts                   # Zustand store
│   ├── types.ts                   # TypeScript definitions
│   ├── section-catalog.ts         # Section definitions for picker
│   ├── prop-schemas.ts            # Prop validation schemas
│   ├── content-locale-context.tsx # Content locale context
│   ├── localized-page-content.ts  # Localized page content utils
│   ├── blog-section-data.ts       # Blog section data utilities
│   ├── sidebar-nav-context.tsx    # Sidebar navigation context
│   └── atom-strategies/           # Atom Strategy Pattern implementations
│       ├── index.ts               # Strategy exports
│       ├── registry.ts            # Strategy registry
│       ├── types.ts               # Strategy type definitions
│       ├── badge-strategy.tsx     # Badge atom editor behavior
│       ├── blog-post-card-strategy.tsx # Blog post card editor behavior
│       ├── blog-post-meta-strategy.tsx # Blog post meta editor behavior
│       ├── button-strategy.tsx    # Button atom editor behavior
│       ├── divider-strategy.tsx   # Divider atom editor behavior
│       ├── icon-strategy.tsx      # Icon atom editor behavior
│       ├── image-strategy.tsx     # Image atom editor behavior
│       ├── video-strategy.tsx     # Video atom editor behavior
│       ├── link-strategy.tsx      # Link atom editor behavior
│       └── text-strategy.tsx      # Text atom editor behavior
```

### Editor Content (`packages/editor-content/`)

```
editor-content/
├── index.ts                       # ATOM_REGISTRY, SECTION_REGISTRY exports
├── atoms/
│   ├── index.ts
│   ├── ButtonAtom.tsx
│   ├── BadgeAtom.tsx
│   ├── LinkAtom.tsx
│   ├── TextAtom.tsx
│   ├── ImageAtom.tsx
│   ├── VideoAtom.tsx
│   ├── IconAtom.tsx
│   ├── LogoAtom.tsx
│   └── DividerAtom.tsx
└── sections/
    ├── index.ts
    ├── hero/                      # HeroCentered, HeroSplit, HeroBackground
    ├── features/                  # FeaturesGrid, FeaturesList
    ├── cta/                       # CTABanner, CTACard
    ├── content/                   # ContentText, ContentWithImage
    ├── footer/                    # FooterSimple, FooterColumns
    ├── navbar/                    # NavbarSimple
    ├── testimonials/              # TestimonialsGrid
    ├── stats/                     # StatsRow
    └── logos/                     # LogoCloud
```

---

## State Management

### Technology Stack

- **Zustand** - State management
- **Immer** - Immutable updates with mutable syntax
- **Zundo** - Undo/redo temporal history
- **TanStack Query** - Server state management

### State Shape

```typescript
interface BuilderState {
  branding: Branding;
  page: {
    rootOrder: string[];                    // Ordered root section IDs
    nodes: Record<string, BuilderNode>;     // Normalized flat storage
    selectedNodeId: string | null;
    hoveredNodeId: string | null;
  };
}
```

### Branding State

```typescript
interface Branding {
  colors: {
    primary: string;      // e.g., '#3b82f6'
    secondary: string;
    accent: string;
    background: string;
    foreground: string;
  };
  typography: {
    headingFont: string;  // e.g., 'Inter'
    bodyFont: string;
    baseSize: number;     // in pixels
    typeScale: TypeScaleRatio; // 'compact' | 'balanced' | 'classic' | 'distinct' | 'bold'
  };
  borderRadius: string;   // e.g., '0.5rem'
  spacing: {
    containerPadding: string;
    sectionGap: string;
  };
}
```

### Store Actions

| Action | Signature | Description |
|--------|-----------|-------------|
| `selectNode` | `(nodeId: string \| null) => void` | Set selected node |
| `setHoveredNode` | `(nodeId: string \| null) => void` | Set hovered node |
| `updateSettings` | `(nodeId: string, data: object) => void` | Update section settings or component props |
| `swapSectionVariant` | `(sectionId: string, newVariantId: string) => void` | Change variant, preserve content |
| `moveNode` | `(payload: MovePayload) => void` | Drag & drop node between slots |
| `addNode` | `(parentId: string, slotName: string, node: BuilderNode, index?: number) => void` | Add node to slot |
| `removeNode` | `(nodeId: string) => void` | Remove node and descendants |
| `setPage` | `(nodes: Record, rootOrder: string[]) => void` | Bulk replace page data |
| `setBranding` | `(branding: Branding) => void` | Update branding |
| `reorderRootSections` | `(newOrder: string[]) => void` | Reorder sections |
| `duplicateSection` | `(sectionId: string) => void` | Create deep copy of section |
| `resetSection` | `(sectionId: string) => void` | Reset section to default content |
| `resetToDefault` | `() => void` | Reset entire page to default state |

### Selector Hooks

```typescript
// Get a specific node
const node = useNode(nodeId);

// Get the selected node
const selectedNode = useSelectedNode();

// Get root section order
const rootOrder = useRootOrder();

// Get branding settings
const branding = useBranding();

// Get child IDs of a slot (stable reference)
const childIds = useSlotChildIds(parentId, slotName);
```

### Undo/Redo

```typescript
// Access temporal store
const { undo, redo, pastStates, futureStates } = useTemporalStore(state => state);

// Only page content and branding are tracked (not selection/hover)
```

---

## Type System

### Node Hierarchy

```
BuilderNode (discriminated union)
├── SectionNode (type: 'SECTION')
│   ├── Contains slots with child node IDs
│   └── Maps to section components via variantId
└── ComponentNode (type: 'COMPONENT')
    ├── Leaf nodes with no children
    └── Maps to atom components via componentType
```

### BaseNode

```typescript
interface BaseNode {
  id: string;                    // Unique identifier
  type: NodeType;                // 'SECTION' | 'COMPONENT'
  parentId: string | null;       // null for root sections
  slotName: string | null;       // Which slot this occupies
}
```

### SectionNode

```typescript
interface SectionNode extends BaseNode {
  type: 'SECTION';
  sectionType: SectionCategory;           // 'hero' | 'features' | etc.
  variantId: string;                      // Key in SECTION_REGISTRY
  settings: SectionSettings;              // Layout configuration
  slots: Record<string, string[]>;        // Slot name → child IDs
}
```

**Section Categories:**
`hero | features | testimonials | stats | logos | cta | footer | header | content | gallery | pricing | contact | navbar`

### ComponentNode

```typescript
interface ComponentNode extends BaseNode {
  type: 'COMPONENT';
  componentType: ComponentVariant;        // 'button' | 'text' | 'field-text' | etc.
  props: ComponentProps;                  // Component-specific props
}
```

**Component Variants:**

**UI Components:**
`button | link | icon | badge | image | video | text | logo | divider`

**Form Fields:**
`field-text | field-email | field-phone | field-textarea | field-select | field-checkbox | field-radio | submit-button`

### ComponentProps

```typescript
interface ComponentProps {
  // Text
  content?: string;
  as?: 'heading' | 'paragraph' | 'eyebrow';  // Semantic types, not HTML tags
  
  // Button/Link
  label?: string;
  href?: string;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'default' | 'muted' | 'underline';
  size?: 'sm' | 'md' | 'lg';
  
  // Image
  src?: string;
  alt?: string;
  mediaId?: string;              // For S3/media library integration
  
  // Video
  videoSrc?: string;
  videoProvider?: 'youtube' | 'vimeo' | 'self-hosted';
  videoId?: string;
  poster?: string;
  autoplay?: boolean;
  muted?: boolean;
  loop?: boolean;
  controls?: boolean;
  
  // Icon
  iconName?: string;
  
  // Logo
  text?: string;
  logoType?: 'Text';
  logoSize?: 'SM' | 'Base' | 'LG';
  
  // Styling
  weight?: 'normal' | 'medium' | 'semibold' | 'bold';
  align?: 'left' | 'center' | 'right';
  color?: 'default' | 'muted' | 'primary' | 'accent';
  
  [key: string]: unknown;
}
```

### Type Guards

```typescript
function isSectionNode(node: BuilderNode): node is SectionNode;
function isComponentNode(node: BuilderNode): node is ComponentNode;
```

---

## Component Architecture

### Rendering Hierarchy

```
PageEditorRoute
└── PageCanvas (CSS variable injection)
    └── PageRenderer (defined in section-renderer.tsx)
        └── SectionRenderer (per root section)
            ├── [SectionComponent] (from SECTION_REGISTRY)
            │   ├── bodySlot → SlotRenderer → AtomRenderer(s)
            │   ├── actionsSlot → SlotRenderer → AtomRenderer(s)
            │   └── ...other slots...
            └── AddSectionButton
```

### SectionRenderer

**File:** `components/section-renderer.tsx`

**Responsibilities:**
1. Look up section node from store
2. Resolve `variantId` → React component via `SECTION_REGISTRY`
3. Pre-render slot contents via `SlotRenderer`
4. Handle selection/hover states
5. Render add/delete controls
6. Contains `PageRenderer` component (lines 551-581)

```typescript
const SectionComponent = SECTION_REGISTRY[section.variantId];

<SectionComponent
  bodySlot={resolvedSlots.body}
  actionsSlot={resolvedSlots.actions}
  mediaSlot={resolvedSlots.media}
  headerSlot={resolvedSlots.header}
  itemsSlot={resolvedSlots.items}
  {...sectionSettings}
/>
```

### SlotRenderer

**Responsibilities:**
1. Get child IDs via `useSlotChildIds(parentId, slotName)`
2. Determine slot orientation (vertical/horizontal)
3. Render each child via `SlotChildRenderer`
4. Show placeholder when empty

**Slot Orientations:**

| Slot | Orientation | Layout |
|------|-------------|--------|
| `body` | vertical | Full-width, stacked |
| `header` | vertical | Full-width, stacked |
| `actions` | horizontal | Inline, side-by-side |
| `social` | horizontal | Inline, side-by-side |
| `items` | horizontal | Inline/grid |
| `links` | horizontal | Inline, wrapped |
| `media` | horizontal | Inline |
| `logo` | horizontal | Inline |

### AtomRenderer

**File:** `components/atom-renderer.tsx`

**Responsibilities:**
1. Look up component node from store
2. Map `node.props` → atom-specific props via strategy's `mapProps()`
3. Resolve `componentType` → React component via `ATOM_REGISTRY`
4. Handle click for selection
5. Apply hover styling based on slot orientation
6. Special handling for images with presigned URLs

```typescript
const AtomComponent = ATOM_REGISTRY[node.componentType];
const strategy = ATOM_STRATEGY_REGISTRY[node.componentType];
const atomProps = strategy.mapProps(node.props);

<div className={slotOrientation === 'vertical' ? 'w-full' : 'inline-block'}>
  <AtomComponent {...atomProps} />
</div>
```

### Registries

**File:** `editor-content/index.ts`

```typescript
export const ATOM_REGISTRY = {
  button: ButtonAtom,
  badge: BadgeAtom,
  link: LinkAtom,
  text: TextAtom,
  image: ImageAtom,
  video: VideoAtom,
  icon: IconAtom,
  logo: LogoAtom,
  divider: DividerAtom,
} as const;

export const SECTION_REGISTRY = {
  'hero-centered': HeroCentered,
  'hero-split': HeroSplit,
  'hero-background': HeroBackground,
  'features-grid': FeaturesGrid,
  'features-list': FeaturesList,
  'cta-banner': CTABanner,
  'cta-card': CTACard,
  'content-text': ContentText,
  'content-with-image': ContentWithImage,
  'footer-simple': FooterSimple,
  'footer-columns': FooterColumns,
  'navbar-simple': NavbarSimple,
  'testimonials-grid': TestimonialsGrid,
  'stats-row': StatsRow,
  'logos-cloud': LogoCloud,
} as const;
```

---

## Atom Strategy Pattern

The Atom Strategy Pattern separates pure rendering components from editor-specific behavior. Each atom type has a strategy that defines:

- Default props
- How to map store props to atom props
- Editor UI components (controls, forms)
- Icon and label for the component picker

### Strategy Interface

**File:** `lib/atom-strategies/types.ts`

```typescript
interface AtomStrategy<TProps> {
  type: ComponentVariant;
  label: string;
  icon: LucideIcon;
  description: string;
  defaultProps: TProps;
  mapProps: (props: ComponentProps) => TProps;
  EditorComponent: FC<EditorAtomProps>;
}
```

### Strategy Registry

**File:** `lib/atom-strategies/registry.ts`

```typescript
export const ATOM_STRATEGY_REGISTRY = {
  button: buttonStrategy,
  badge: badgeStrategy,
  link: linkStrategy,
  text: textStrategy,
  image: imageStrategy,
  icon: iconStrategy,
  logo: logoStrategy,
  divider: dividerStrategy,
};
```

### Adding a New Atom Strategy

1. Create strategy file in `lib/atom-strategies/`
2. Define strategy with default props, mapping, and editor component
3. Export from `lib/atom-strategies/index.ts`
4. Add to `ATOM_STRATEGY_REGISTRY`

---

## Editor Content (Atoms & Sections)

### Available Atoms

| Atom | Key Props | Description |
|------|-----------|-------------|
| **ButtonAtom** | `label, variant, size, icon, disabled` | Themed button (primary/secondary/outline/ghost) |
| **BadgeAtom** | `label, variant, size` | Small label badge |
| **LinkAtom** | `label, href, variant, size, openInNewTab` | Styled hyperlink |
| **TextAtom** | `content, as, weight, align, color` | Semantic text (heading/paragraph/eyebrow) with auto-sizing |
| **ImageAtom** | `src, alt, aspectRatio, objectFit, rounded, mediaId` | Responsive image with S3 integration |
| **VideoAtom** | `videoSrc, videoProvider, videoId, poster, autoplay, muted, loop, controls, aspectRatio, rounded` | Video player supporting YouTube, Vimeo, and self-hosted videos |
| **IconAtom** | `name, size, color, strokeWidth` | Iconify icon (e.g. "lucide:arrow-right"), fetched as SVG with caching and fallback |
| **LogoAtom** | `text, type, size` | Text-based logo using heading font and theme sizes |
| **DividerAtom** | `orientation, variant, thickness, color` | Horizontal/vertical divider |

### Available Sections

| Category | Variants | Slots |
|----------|----------|-------|
| **Hero** | `hero-centered`, `hero-split`, `hero-background` | body, actions, media |
| **Features** | `features-grid`, `features-list` | header, items |
| **CTA** | `cta-banner`, `cta-card` | body, actions, (media) |
| **Content** | `content-text`, `content-with-image` | body, (media, actions) |
| **Footer** | `footer-simple`, `footer-columns` | body, links, (social, actions) |
| **Navbar** | `navbar-simple` | logo, links, actions |
| **Testimonials** | `testimonials-grid` | header, items |
| **Stats** | `stats-row` | items |
| **Logos** | `logos-cloud` | header, items |

---

## Theming System

### Architecture

1. **BrandingPanel** updates `branding` state in store
2. **useThemeRef** hook subscribes to branding changes
3. CSS variables are applied directly to PageCanvas DOM element
4. All atoms/sections use Tailwind `x-*` classes (custom theme plugin)

### CSS Variable Mapping

```typescript
// Applied by useThemeRef to canvas element
--xprimary: colors.primary
--xprimary-foreground: (derived for contrast)
--xsecondary: colors.secondary
--xsecondary-foreground: (derived)
--xaccent: colors.accent
--xaccent-foreground: (derived)
--xbackground: colors.background
--xforeground: colors.foreground
--xmuted: (derived from background)
--xmuted-foreground: (derived)
--xborder: (derived from background)
--xradius: borderRadius
--xfont-heading: typography.headingFont
--xfont-body: typography.bodyFont
--xfont-size: typography.baseSize
--xtype-scale: typography.typeScale
--xcontainer-padding: spacing.containerPadding
--xsection-gap: spacing.sectionGap
```

### Usage in Components

**Atoms:**
```typescript
// ButtonAtom
className="bg-xprimary text-xprimary-foreground hover:opacity-90"
```

**Sections:**
```typescript
// HeroCentered
className="py-[var(--xsection-gap)] px-[var(--xcontainer-padding)] bg-xbackground text-xforeground"
```

**Key Rule:** Atoms and sections must NEVER use hardcoded colors. All colors come from CSS variables for consistent theming.

---

## Data Flow

### Store → Renderers → Atoms

```
┌─────────────────────────────────────────────────────────┐
│ Zustand Store (normalized)                               │
│ nodes: {                                                 │
│   'sec-1': { type: 'SECTION', slots: { body: ['t1'] }}  │
│   't1': { type: 'COMPONENT', componentType: 'text' }     │
│ }                                                        │
└─────────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────┐
│ SectionRenderer                                          │
│ 1. useNode('sec-1') → section node                       │
│ 2. SECTION_REGISTRY[variantId] → React component         │
│ 3. Render SlotRenderer for each slot                     │
└─────────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────┐
│ SlotRenderer                                             │
│ 1. useSlotChildIds('sec-1', 'body') → ['t1']             │
│ 2. Render AtomRenderer per child                         │
└─────────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────┐
│ AtomRenderer                                             │
│ 1. useNode('t1') → component node                        │
│ 2. strategy.mapProps() → atom props                      │
│ 3. ATOM_REGISTRY[componentType] → TextAtom               │
│ 4. <TextAtom {...atomProps} />                           │
└─────────────────────────────────────────────────────────┘
```

### Selection Flow

1. User clicks AtomRenderer/SectionRenderer
2. `onClick` calls `selectNode(nodeId)`
3. Store updates `page.selectedNodeId`
4. Components re-render with selection styling
5. Properties panel shows selected node's settings

### Node Addition

```typescript
// 1. Create section from catalog
const section = createSectionFromVariant(variantId);

// 2. Add to store
store.setPage(
  { ...nodes, [section.id]: section },
  [...rootOrder.slice(0, index), section.id, ...rootOrder.slice(index)]
);

// 3. Create default components
const components = createDefaultComponents(section.id, variantId);
components.forEach(c => store.addNode(section.id, c.slotName, c));

// 4. Select new section
store.selectNode(section.id);
```

### Node Removal

1. Collect all descendant IDs recursively
2. Remove from parent's slot array
3. Remove from `rootOrder` if root section
4. Delete all collected nodes from store
5. Clear selection if deleted node was selected

---

## Section Picker

### Section Catalog Structure

**File:** `lib/section-catalog.ts`

```typescript
const SECTION_CATALOG: SectionCategoryCatalog[] = [
  {
    id: 'hero',
    name: 'Hero',
    description: 'Eye-catching headers...',
    icon: Sparkles,
    variants: [
      {
        id: 'hero-centered',
        name: 'Centered Hero',
        description: 'Centered text with CTA',
        implemented: true,
        defaultSettings: { alignment: 'center' },
        defaultSlots: { body: [], actions: [], media: [] },
      },
    ],
  },
];
```

### Adding Section Flow

1. User clicks "Add Section" button
2. SectionPickerDialog opens with categories
3. User selects category → sees variants
4. User clicks variant → `handleAddSection(variantId)`:
   - Creates section node from variant definition
   - Adds to store at specified index
   - Creates default content components
   - Selects new section
   - Closes dialog

---

## Adding New Components

### Adding a New Atom

1. **Create atom component** in `editor-content/atoms/`:

```typescript
// new-atom.tsx
export interface NewAtomProps {
  myProp: string;
  variant?: 'default' | 'alternate';
}

export const NewAtom: React.FC<NewAtomProps> = ({ myProp, variant = 'default' }) => {
  return (
    <div className="bg-xbackground text-xforeground">
      {myProp}
    </div>
  );
};
```

2. **Export from atoms index:**

```typescript
// atoms/index.ts
export * from './new-atom';
```

3. **Add to ATOM_REGISTRY:**

```typescript
// editor-content/index.ts
export const ATOM_REGISTRY = {
  // ...existing
  newatom: NewAtom,
};
```

4. **Create atom strategy:**

```typescript
// lib/atom-strategies/newatom-strategy.tsx
export const newAtomStrategy: AtomStrategy<NewAtomProps> = {
  type: 'newatom',
  label: 'New Atom',
  icon: SomeIcon,
  description: 'Description of new atom',
  defaultProps: { myProp: 'default', variant: 'default' },
  mapProps: (props) => ({
    myProp: props.myProp || 'default',
    variant: props.variant || 'default',
  }),
  EditorComponent: NewAtomEditor,
};
```

5. **Add to strategy registry:**

```typescript
// lib/atom-strategies/registry.ts
export const ATOM_STRATEGY_REGISTRY = {
  // ...existing
  newatom: newAtomStrategy,
};
```

### Adding a New Section Variant

1. **Create section component** in `editor-content/sections/[category]/`:

```typescript
// new-section.tsx
interface NewSectionProps {
  bodySlot?: ReactNode;
  actionsSlot?: ReactNode;
  // ...other slots
}

export const NewSection: React.FC<NewSectionProps> = ({ bodySlot, actionsSlot }) => {
  return (
    <section className="py-[var(--xsection-gap)] bg-xbackground">
      <div className="flex flex-col gap-4" data-slot="body">
        {bodySlot}
      </div>
      <div className="flex gap-4" data-slot="actions">
        {actionsSlot}
      </div>
    </section>
  );
};
```

2. **Export from sections index:**

```typescript
// sections/[category]/index.ts
export * from './new-section';
```

3. **Add to SECTION_REGISTRY:**

```typescript
// editor-content/index.ts
export const SECTION_REGISTRY = {
  // ...existing
  'new-section': NewSection,
};
```

4. **Add to section catalog:**

```typescript
// lib/section-catalog.ts
{
  id: 'new-section',
  name: 'New Section',
  description: 'Description...',
  implemented: true,
  defaultSettings: {},
  defaultSlots: { body: [], actions: [] },
}
```

5. **Add default component generation** (optional):

```typescript
// section-catalog.ts or wherever defaults are created
if (variantId === 'new-section') {
  return [
    { componentType: 'text', slotName: 'body', props: { content: 'Title', as: 'heading' } },
    { componentType: 'button', slotName: 'actions', props: { label: 'Click Me' } },
  ];
}
```

---

## Performance Considerations

1. **Normalized State**: O(1) node lookups, efficient updates
2. **Selective Subscriptions**: Components only subscribe to relevant state slices
3. **useSlotChildIds**: Returns stable array reference to prevent unnecessary re-renders
4. **Direct DOM Updates**: Theme changes update CSS variables directly, avoiding React re-renders
5. **Memoization**: `useMemo` for resolved slots in SectionRenderer
6. **Image Optimization**: Presigned URLs with caching via TanStack Query

---

*Last updated: February 2026*
