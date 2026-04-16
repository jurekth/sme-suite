# Page Editor Architecture Report

## Executive Summary

This document provides a comprehensive analysis of the SME Suite page editor architecture, covering data storage, component registration, prop passing, and abstraction layers. Use this guide to understand the system and make informed decisions about refactoring or extending the editor.

---

## 1. Core Architecture Overview

### 1.1 Three-Layer Abstraction Stack

```
┌─────────────────────────────────────────────────────────────────┐
│ LAYER 3: UI/Editor Layer                                         │
│ - FloatingMenu, SectionRenderer, PageEditorRoute                │
│ - Handles user interactions, drag-and-drop, selection           │
│ - Bridges between user actions and state mutations              │
├─────────────────────────────────────────────────────────────────┤
│ LAYER 2: State Management Layer                                  │
│ - Zustand Store (normalized state + Immer + Zundo)              │
│ - Section/Component definitions (types.ts)                      │
│ - Registry mappings (ATOM_REGISTRY, SECTION_REGISTRY)           │
│ - Atom Strategy Pattern (atom-strategies/)                      │
├─────────────────────────────────────────────────────────────────┤
│ LAYER 1: Content/Render Layer                                    │
│ - Atoms (TextAtom, ButtonAtom, etc.) - leaf components          │
│ - Sections (HeroCentered, FeaturesGrid, etc.) - containers      │
│ - Pure React components with Tailwind x-* classes               │
└─────────────────────────────────────────────────────────────────┘
```

---

## 2. Data Storage Architecture

### 2.1 Normalized State Design

**Key Principle**: All nodes (sections and components) are stored in a flat `Record<string, BuilderNode>` lookup table. Tree relationships are reconstructed at runtime via `parentId` and `slotName` references.

**Why Normalized?**
- O(1) node lookups by ID
- No deep cloning required for updates
- Easy to implement undo/redo with Zundo
- Prevents prop drilling and unnecessary re-renders

**State Shape**:
```typescript
interface BuilderState {
  branding: Branding;              // Global theme settings
  page: {
    rootOrder: string[];           // Ordered root section IDs
    nodes: Record<string, BuilderNode>; // Flat storage
    selectedNodeId: string | null; // Currently selected
    hoveredNodeId: string | null;  // Currently hovered
  };
}
```

### 2.2 Node Types

**SectionNode** (Container):
```typescript
interface SectionNode extends BaseNode {
  type: 'SECTION';
  sectionType: SectionCategory;      // 'hero', 'features', etc.
  variantId: string;                 // 'hero-centered', 'hero-split'
  settings: SectionSettings;         // Layout configuration
  slots: Record<string, string[]>;  // Named slots with child IDs
}
```

**ComponentNode** (Atomic):
```typescript
interface ComponentNode extends BaseNode {
  type: 'COMPONENT';
  componentType: ComponentVariant;   // 'button', 'text', 'image', 'video'
  props: ComponentProps;             // Component-specific data
}
```

### 2.3 Content Storage Strategy

**CRITICAL DISTINCTION**: Content is stored in slots, NOT in section settings.

```typescript
// SectionNode slots contain the actual content
slots: {
  body: ['text-1', 'text-2'],      // References to ComponentNodes
  actions: ['button-1', 'button-2'],
  media: ['image-1'],
}

// SectionNode settings are ONLY for layout/configuration
settings: {
  alignment: 'center',
  mediaPosition: 'left',           // NOT the media content itself
  backgroundImage: 'url...',       // Background only
}
```

**Example - Hero Section Data**:
```typescript
{
  id: 'section-hero-1',
  type: 'SECTION',
  sectionType: 'hero',
  variantId: 'hero-centered',
  settings: { alignment: 'center' },  // How it looks
  slots: {
    body: ['text-1', 'text-2'],       // What it says
    actions: ['btn-1', 'btn-2'],
  },
}
```

---

## 3. Component Registration System

### 3.1 Two Registries

The editor uses two separate registries to map node definitions to React components:

**ATOM_REGISTRY** - Maps component types to leaf components:
```typescript
export const ATOM_REGISTRY = {
  button: ButtonAtom,
  badge: BadgeAtom,
  text: TextAtom,
  image: ImageAtom,
  video: VideoAtom,
  // ...
} as const;
```

**SECTION_REGISTRY** - Maps variant IDs to section components:
```typescript
export const SECTION_REGISTRY = {
  'hero-centered': HeroCentered,
  'hero-split': HeroSplit,
  'features-grid': FeaturesGrid,
  // ...
} as const;
```

**Why Two Registries?**
- Separation of concerns: atoms vs sections
- Different mapping keys (componentType vs variantId)
- Allows extensibility without coupling

### 3.2 Atom Strategy Pattern

**New Architecture Addition**: Each atom type now has a corresponding strategy that defines editor behavior:

```typescript
// lib/atom-strategies/types.ts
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

**Strategy Registry**:
```typescript
export const ATOM_STRATEGY_REGISTRY = {
  button: buttonStrategy,
  badge: badgeStrategy,
  text: textStrategy,
  // ...
};
```

**Benefits:**
- Separates pure rendering from editor behavior
- Consistent prop mapping across the editor
- Reusable editor UI components per atom type
- Type-safe defaults and validation

### 3.3 Adding New Components

**To add a new Atom**:
1. Create component in `editor-content/atoms/NewAtom.tsx`
2. Export from `editor-content/atoms/index.ts`
3. Add to `ATOM_REGISTRY` in `editor-content/index.ts`
4. Create strategy in `lib/atom-strategies/newatom-strategy.tsx`
5. Add to `ATOM_STRATEGY_REGISTRY` in `lib/atom-strategies/registry.ts`

**To add a new Section**:
1. Create component in `editor-content/sections/category/`
2. Export from section index
3. Add to `SECTION_REGISTRY` in `editor-content/index.ts`
4. Add to `SECTION_CATALOG` in `section-catalog.ts` (for picker)
5. Add default content creation in `createDefaultComponents()`

---

## 4. Props Flow: From Store to Render

### 4.1 Data Transformation Pipeline

The flow from normalized state to rendered React components involves several transformation steps:

```
Store.nodes['text-1']                    // Source: normalized state
    ↓
strategy.mapProps(props)                 // Transform 1: Strategy maps to atom props
    ↓
AtomRenderer receives atomProps          // Transform 2: Render wrapper
    ↓
TextAtom receives final props            // Transform 3: Leaf render
```

### 4.2 Step-by-Step Breakdown

**Step 1: Store Lookup** (in AtomRenderer)
```typescript
const node = useNode(nodeId);           // Gets ComponentNode from store
const strategy = ATOM_STRATEGY_REGISTRY[node.componentType];
const atomProps = strategy.mapProps(node.props);
```

**Step 2: Props Mapping** (strategy.mapProps function)
```typescript
// text-strategy.tsx
mapProps: (props) => ({
  content: props.content || 'Text content',
  as: props.as || 'paragraph',
  align: props.align,
  weight: props.weight,
}),
```

**Step 3: Component Resolution**
```typescript
const AtomComponent = ATOM_REGISTRY[node.componentType];
<AtomComponent {...atomProps} />
```

### 4.3 Special Case: Text Editing

Text components have a special `EditableText` wrapper that handles contentEditable:

```typescript
// In AtomRenderer
{isTextComponent ? (
  <EditableText
    nodeId={nodeId}
    {...atomProps}
  />
) : (
  <AtomComponent {...atomProps} />
)}
```

`EditableText` renders either:
- `TextAtom` when not editing (display mode)
- `contentEditable` div when editing (edit mode)

---

## 5. Section Rendering Architecture

### 5.1 Slot-Based Rendering

Sections receive pre-rendered slot content as props:

```typescript
// HeroCentered component receives:
interface HeroCenteredProps {
  bodySlot?: React.ReactNode;    // Already rendered TextAtom components
  actionsSlot?: React.ReactNode; // Already rendered ButtonAtom components
  mediaSlot?: React.ReactNode;   // Already rendered ImageAtom components
}
```

**Why pre-rendered?**
- Sections are pure layout containers
- They don't need to know about the component registry
- Simplifies section component API
- Enables server-side rendering in the future

### 5.2 Slot Resolution Process

```
SectionNode.slots['body'] = ['text-1', 'text-2']
              ↓
    SlotRenderer(parentId, 'body')
              ↓
    For each childId:
      - Get node from store
      - strategy.mapProps()
      - Render AtomComponent
              ↓
    Collect all rendered children
              ↓
    Pass as bodySlot prop to SectionComponent
```

**Code Flow**:
```typescript
// In SectionRenderer
const resolvedSlots = useMemo(() => {
  const slots: Record<string, ReactNode> = {};
  for (const slotName of slotNames) {
    slots[slotName] = (
      <SlotRenderer parentId={nodeId} slotName={slotName} />
    );
  }
  return slots;
}, [nodeId, slotNames]);

// Pass to section
<HeroCentered
  bodySlot={resolvedSlots.body}
  actionsSlot={resolvedSlots.actions}
/>
```

### 5.3 Slot Orientation

Different slots have different layout orientations:

```typescript
const SLOT_ORIENTATIONS: Record<string, SlotOrientation> = {
  body: 'vertical',     // Stack items vertically
  header: 'vertical',   // Stack items vertically
  actions: 'horizontal',// Line up side by side
  social: 'horizontal', // Line up side by side
  items: 'horizontal',  // Grid/flex row
  links: 'horizontal',  // Inline, wrapped
  media: 'horizontal',  // Inline
  logo: 'horizontal',   // Inline (navbar)
};
```

This affects how the AtomRenderer applies styling (e.g., `w-full` for vertical slots).

---

## 6. State Management Patterns

### 6.1 Zustand + Immer + Zundo

**Zustand**: Provides reactive state with selector-based subscriptions
**Immer**: Enables mutable-style updates that produce immutable state
**Zundo**: Tracks history for undo/redo functionality

**Store Creation Pattern**:
```typescript
export const useBuilderStore = create<BuilderStore>()(
  temporal(
    immer((set, get) => ({
      // Initial state
      ...createMockInitialState(),
      
      // Actions
      selectNode: (nodeId) => set((state) => {
        state.page.selectedNodeId = nodeId;
      }),
      
      updateSettings: (nodeId, data) => set((state) => {
        const node = state.page.nodes[nodeId];
        if (isSectionNode(node)) {
          Object.assign(node.settings, data);  // Immer handles immutability
        } else if (isComponentNode(node)) {
          Object.assign(node.props, data);
        }
      }),
    })),
    {
      // Zundo config - only track nodes and rootOrder
      partialize: (state) => ({
        page: { rootOrder: state.page.rootOrder, nodes: state.page.nodes },
        branding: state.branding,
      }),
    }
  )
);
```

### 6.2 Action Types

**Selection**: `selectNode`, `setHoveredNode`
**Updates**: `updateSettings` (handles both sections and components)
**CRUD**: `addNode`, `removeNode`, `duplicateSection`, `resetSection`, `resetToDefault`
**Reordering**: `moveNode`, `reorderRootSections`
**Variant**: `swapSectionVariant`

### 6.3 Selector Hooks

Optimized for React renders with selective subscriptions:

```typescript
// Only re-renders when this specific node changes
export const useNode = (nodeId: string | null) =>
  useBuilderStore((state) => (nodeId ? state.page.nodes[nodeId] : undefined));

// Only re-renders when selection changes
export const useSelectedNode = () =>
  useBuilderStore((state) =>
    state.page.selectedNodeId
      ? state.page.nodes[state.page.selectedNodeId]
      : undefined
  );

// Returns stable array reference
export const useSlotChildIds = (parentId: string, slotName: string) =>
  useBuilderStore((state) => {
    const parent = state.page.nodes[parentId];
    if (!parent || !isSectionNode(parent)) return EMPTY_ARRAY;
    return parent.slots[slotName] || EMPTY_ARRAY;
  });
```

---

## 7. Theming System

### 7.1 CSS Variable Injection

Branding settings are applied as CSS custom properties via the `useThemeRef` hook:

```typescript
// PageCanvas applies CSS variables
const themeRef = useThemeRef();

// CSS variables mapped from Branding
--xprimary: #3b82f6
--xsecondary: #64748b
--xaccent: #f59e0b
--xbackground: #ffffff
--xforeground: #0f172a
--xfont-heading: 'Inter'
--xfont-body: 'Inter'
--xfont-size: 16
--xtype-scale: 'balanced'
--xradius: 0.5rem
```

### 7.2 Tailwind x-* Classes

Components use custom Tailwind classes that map to CSS variables:

```typescript
// In TextAtom.tsx
className={cn(
  'text-xforeground',           // Uses var(--xforeground)
  'text-xmuted-foreground',     // Uses var(--xmuted-foreground)
)}

// In ButtonAtom.tsx
className={cn(
  'bg-xprimary',                // Uses var(--xprimary)
  'text-xprimary-foreground',   // Uses var(--xprimary-foreground)
)}
```

**Critical Rule**: Atoms and sections must NEVER use hardcoded colors. All theming comes from CSS variables.

---

## 8. Section Catalog vs Section Registry

### 8.1 Two Different Concepts

**SECTION_REGISTRY** (`editor-content/index.ts`):
- Runtime mapping: `variantId → ReactComponent`
- Used by SectionRenderer to render sections
- Simple object lookup

**SECTION_CATALOG** (`section-catalog.ts`):
- Metadata for the section picker UI
- Contains names, descriptions, icons, default settings
- Used to populate the "Add Section" dialog
- Defines what sections are available to users

### 8.2 Relationship

```typescript
// SECTION_CATALOG defines what's available
{
  id: 'hero',
  name: 'Hero',
  variants: [
    {
      id: 'hero-centered',     // ← Matches SECTION_REGISTRY key
      name: 'Centered Hero',
      defaultSettings: { alignment: 'center' },
      defaultSlots: { body: [], actions: [], media: [] },
    }
  ]
}

// SECTION_REGISTRY provides the implementation
{
  'hero-centered': HeroCentered,  // ← React component
}
```

**Key Point**: The `id` in the catalog must match a key in the registry.

---

## 9. Common Patterns & Best Practices

### 9.1 When Adding New Props

**For Component Props**:
1. Add to `ComponentProps` interface in `types.ts`
2. Map in strategy's `mapProps()` function
3. Add UI control in strategy's `EditorComponent`
4. Apply in Atom component (e.g., `TextAtom.tsx`)

**For Section Settings**:
1. Add to `SectionSettings` interface in `types.ts`
2. Add to section Popover in `SectionRenderer.tsx`
3. Apply in section component (e.g., `HeroCentered.tsx`)

### 9.2 Avoiding Prop Drilling

Use the registry pattern instead of passing props through multiple layers:

```typescript
// BAD: Passing props through multiple layers
<PageRenderer sections={sections} />
  → <Section section={section} />
    → <HeroCentered content={section.content} />

// GOOD: Registry lookup at render time
SectionRenderer looks up variantId in SECTION_REGISTRY
  → Gets HeroCentered component
  → Renders with pre-resolved slots
```

### 9.3 Preserving Content on Variant Swap

The `swapSectionVariant` action only changes `variantId`, preserving all slots:

```typescript
swapSectionVariant: (sectionId, newVariantId) => {
  const node = state.page.nodes[sectionId];
  node.variantId = newVariantId;  // Only this changes
  // slots, settings, and all children are preserved!
}
```

This allows users to switch from "Hero A" to "Hero B" without losing content.

---

## 10. Extensibility Recommendations

### 10.1 Current Strengths

1. **Clear separation** between content (slots) and layout (settings)
2. **Normalized state** enables efficient updates and undo/redo
3. **Registry pattern** makes it easy to add new atoms/sections
4. **CSS variable theming** allows instant brand updates
5. **Slot-based architecture** provides flexible content composition
6. **Atom Strategy Pattern** separates concerns and enables type safety

### 10.2 Areas for Improvement

1. **Props mapping duplication**: Each strategy manually maps props. Consider a schema-based approach.

2. **Type safety**: The `ComponentProps` interface uses index signatures, losing type safety for specific components.

3. **Section catalog coupling**: `createDefaultComponents()` in section-catalog.ts has hardcoded logic for each variant.

4. **No server-side rendering**: The registry system is designed for it, but not yet implemented.

5. **Settings validation**: No runtime validation of section settings or component props.

### 10.3 Proposed Refactorings

**1. Schema-Based Props**:
```typescript
// Instead of manual mapping
const TextAtomSchema = {
  content: { type: 'string', default: 'Text content' },
  as: { type: 'enum', values: ['heading', 'paragraph', 'eyebrow'], default: 'paragraph' },
  align: { type: 'enum', values: ['left', 'center', 'right'] },
  weight: { type: 'enum', values: ['normal', 'medium', 'semibold', 'bold'] },
};

// Auto-generate mapProps from schema
```

**2. Typed Component Props**:
```typescript
// Instead of index signature
type ComponentPropsMap = {
  text: TextAtomProps;
  button: ButtonAtomProps;
  image: ImageAtomProps;
  // ...
};

interface ComponentNode<T extends ComponentVariant> extends BaseNode {
  componentType: T;
  props: ComponentPropsMap[T];
}
```

**3. Section Definition Objects**:
```typescript
// Instead of hardcoded createDefaultComponents
const HeroCenteredDefinition = {
  id: 'hero-centered',
  slots: ['body', 'actions', 'media'],
  defaultSettings: { alignment: 'center' },
  defaultContent: {
    body: [
      { componentType: 'text', props: { content: 'Title', as: 'heading' } },
    ],
  },
};
```

---

## 11. File Organization Map

```
features/page-editor/
├── lib/
│   ├── types.ts              # All type definitions
│   ├── store.ts              # Zustand store + actions
│   ├── section-catalog.ts    # Section metadata for picker
│   ├── sidebar-nav-context.tsx # Sidebar navigation state
│   └── atom-strategies/      # Atom Strategy Pattern
│       ├── types.ts          # Strategy interface
│       ├── registry.ts       # Strategy registry
│       ├── badge-strategy.tsx
│       ├── button-strategy.tsx
│       ├── divider-strategy.tsx
│       ├── icon-strategy.tsx
│       ├── image-strategy.tsx
│       ├── video-strategy.tsx
│       ├── link-strategy.tsx
│       └── text-strategy.tsx
├── components/
│   ├── SectionRenderer.tsx   # Main section rendering (contains PageRenderer)
│   ├── AtomRenderer.tsx      # Atom rendering with strategy lookup
│   ├── ComponentPicker.tsx   # UI for adding components
│   ├── FloatingMenu.tsx      # Component property editor
│   ├── EditableText.tsx      # Text inline editing wrapper
│   ├── PageCanvas.tsx        # CSS variable injection
│   └── PublicRenderer.tsx    # Public-facing renderer
└── hooks/
    ├── useThemeRef.ts        # CSS variable injection hook
    └── usePagePersistence.ts # Auto-save/load hook

editor-content/
├── index.ts                  # ATOM_REGISTRY + SECTION_REGISTRY
├── atoms/
│   ├── TextAtom.tsx          # Leaf text component
│   ├── ButtonAtom.tsx        # Leaf button component
│   ├── ImageAtom.tsx         # Image with S3 integration
│   ├── VideoAtom.tsx         # Video player (YouTube, Vimeo, self-hosted)
│   └── ...
└── sections/
    ├── hero/
    │   ├── HeroCentered.tsx  # Section component
    │   ├── HeroSplit.tsx
    │   └── HeroBackground.tsx
    ├── navbar/
    │   └── NavbarSimple.tsx  # Navigation bar
    └── ...
```

---

## 12. Concrete Example: Adding a New Property

**Scenario**: Add "maxWidth" prop to TextAtom

**Step 1**: Update types (`types.ts`)
```typescript
interface ComponentProps {
  // ... existing props
  maxWidth?: 'sm' | 'md' | 'lg' | 'full';
}
```

**Step 2**: Update TextAtom (`editor-content/atoms/TextAtom.tsx`)
```typescript
export interface TextAtomProps {
  // ... existing props
  maxWidth?: 'sm' | 'md' | 'lg' | 'full';
}

export const TextAtom: React.FC<TextAtomProps> = ({
  // ... existing props
  maxWidth = 'full',
}) => {
  const maxWidthClasses = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    full: 'max-w-full',
  };
  
  return (
    <Tag className={cn(
      // ... existing classes
      maxWidthClasses[maxWidth],
    )}>
      {content}
    </Tag>
  );
};
```

**Step 3**: Update strategy (`lib/atom-strategies/text-strategy.tsx`)
```typescript
export const textStrategy: AtomStrategy<TextAtomProps> = {
  // ... existing config
  mapProps: (props) => ({
    // ... existing mappings
    maxWidth: props.maxWidth as TextAtomProps['maxWidth'],
  }),
  EditorComponent: TextEditor,
};
```

**Step 4**: Add UI control in strategy's EditorComponent
```typescript
// Inside TextEditor component
<ToggleButtonGroup
  label="Max Width"
  value={props.maxWidth as string || 'full'}
  options={[
    { value: 'sm', label: 'Small' },
    { value: 'md', label: 'Medium' },
    { value: 'lg', label: 'Large' },
    { value: 'full', label: 'Full' },
  ]}
  onChange={(v) => onUpdate('maxWidth', v)}
/>
```

---

## Conclusion

The page editor uses a well-architected three-layer system with clear separation of concerns:

1. **Normalized state** enables efficient updates and undo/redo
2. **Registry pattern** provides extensibility without tight coupling
3. **Slot-based content** separates layout from content
4. **CSS variable theming** allows instant brand updates
5. **Atom Strategy Pattern** separates rendering from editor behavior

The main areas for improvement are around type safety (stricter ComponentProps) and reducing duplication in the props mapping layer.

**Key Takeaway**: Always remember the content/settings split - content lives in slots (ComponentNodes), settings configure how sections look (SectionNode.settings).

---

*Last updated: February 2026*
