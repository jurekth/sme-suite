---
name: feature-workflow
description: Workflow for implementing or editing features in SME Suite. Guides agents through understanding requirements, documenting in feature-doc/, and implementing according to project conventions.
license: MIT
compatibility: opencode
metadata:
  audience: developers
  project: sme-suite
  type: workflow
---

## What I Do

I provide a structured workflow for implementing or editing features in the SME Suite website builder project. I ensure features are:

- Properly documented before implementation
- Implemented following project conventions
- Consistent with existing feature patterns
- Tested and validated

## When to Use Me

Use this skill when:
- Implementing a new feature (e.g., Forms, E-commerce, Scheduling)
- Editing an existing feature
- Adding new functionality to the page editor
- Creating new API endpoints or database schemas
- Adding new UI components or sections

## Workflow Steps

### Step 1: Understand Requirements

Before writing any code:

1. **Review existing documentation:**
   - Check `PRODUCT.md` for planned features and scope
   - Check `AGENTS.md` for tech stack and conventions
   - Check `EDITOR.md` for page editor architecture (if applicable)

2. **Analyze the feature:**
   - What is the core functionality?
   - Which parts of the stack are involved? (frontend, backend, database)
   - Are there similar existing features to use as reference?

3. **Identify scope:**
   - Is this a new feature or extending an existing one?
   - What are the minimum viable requirements?
   - What are the nice-to-have enhancements?

### Step 2: Create Feature Documentation

**Create a markdown file in `feature-doc/<feature-name>.md`** with the following structure:

```markdown
# Feature: [Feature Name]

## Overview
Brief description of what this feature does and its value proposition.

## Requirements

### Functional Requirements
- [ ] Requirement 1
- [ ] Requirement 2
- [ ] Requirement 3

### Non-Functional Requirements
- Performance considerations
- Security requirements
- Accessibility requirements

## Technical Design

### Frontend (apps/web/src/features/[feature-name]/)
- Component structure
- State management approach
- API integration

### Backend (apps/server/)
- API endpoints
- Request/response schemas
- Authentication/authorization

### Database (packages/db/)
- Schema changes
- Migration requirements
- Relationships

## Implementation Plan

### Phase 1: [Phase Name]
- [ ] Task 1
- [ ] Task 2

### Phase 2: [Phase Name]
- [ ] Task 3
- [ ] Task 4

## References
- Similar features: [list existing features for reference]
- External documentation: [links]
```

### Step 3: Follow Project Conventions

#### File Structure

**Frontend Features** (`apps/web/src/features/[feature-name]/`):
```
features/[feature-name]/
├── components/           # React components
│   ├── [feature-name]-route.tsx
│   ├── [feature-name]-screen.tsx
│   └── [component-name].tsx
├── hooks/               # Custom React hooks
│   └── use[hook-name].ts
├── lib/                 # Utilities, types, store
│   ├── types.ts
│   ├── store.ts
│   └── utils.ts
└── index.ts             # Public exports
```

**Backend** (`apps/server/`):
- Define API contracts using ORPC
- Implement handlers in appropriate route files
- Use Zod for validation

**Database** (`packages/db/src/schema/`):
- Define tables using Drizzle ORM
- Use `pgTable` for PostgreSQL tables
- Export schemas from `packages/db/src/index.ts`

#### Naming Conventions

- **Files:** `kebab-case` (e.g., `user-profile.tsx`, `schema.ts`)
- **Variables/Functions:** `camelCase`
- **Components:** `PascalCase`
- **Constants:** `UPPER_SNAKE_CASE`
- **Database Tables:** `snake_case` (e.g., `user_profiles`)

#### Imports

- Use workspace aliases: `@sme-suite/db`, `@sme-suite/api`
- Use frontend aliases: `@/*` for `./src/*`, `@f/*` for `./src/features/*`

### Step 4: Implementation

#### For Page Editor Features (Atoms/Sections):

1. **Create Atom Component** (`editor-content/atoms/`):
   - Define props interface
   - Use CSS variables for theming (`x-*` classes)
   - Export from `editor-content/atoms/index.ts`

2. **Create Atom Strategy** (`page-editor/lib/atom-strategies/`):
   - Define default props
   - Implement `mapProps` function
   - Create `EditorComponent` for properties panel
   - Add to `ATOM_STRATEGY_REGISTRY`

3. **Register Atom** (`editor-content/index.ts`):
   - Add to `ATOM_REGISTRY`

4. **Create Section** (if applicable) (`editor-content/sections/[category]/`):
   - Define slots and props
   - Use CSS variables for styling
   - Export from section index
   - Add to `SECTION_REGISTRY`
   - Add to section catalog (`lib/section-catalog.ts`)

#### For Regular Features:

1. **Create feature directory** in `apps/web/src/features/`
2. **Implement components** following React 19 + TypeScript patterns
3. **Add routing** using TanStack Router
4. **Implement API** using ORPC/Hono
5. **Add database schema** if needed

### Step 5: Testing & Validation

1. **Type checking:**
   ```bash
   bun run check-types
   # Or for specific package:
   turbo -F web check-types
   ```

2. **Build verification:**
   ```bash
   bun run build
   ```

3. **Database migrations** (if schema changed):
   ```bash
   bun run db:generate
   bun run db:push
   ```

4. **Manual testing:**
   - Run dev server: `bun run dev`
   - Test the feature in browser
   - Verify responsive design
   - Check accessibility

### Step 6: Update Documentation

After implementation:

1. Update the feature-doc file with:
   - Completed requirements
   - Any deviations from original plan
   - Known issues or limitations
   - Future enhancements

2. Update relevant project documentation:
   - `PRODUCT.md` (if feature scope changed)
   - `EDITOR.md` (if page editor changed)
   - `AGENTS.md` (if conventions changed)

## Example Usage

**User:** "Implement a form builder feature"

**Agent Workflow:**

1. Check `PRODUCT.md` - Forms are listed as "In Progress"
2. Create `feature-doc/form-builder.md` with:
   - Requirements (visual builder, field types, validation)
   - Technical design (frontend components, API, database)
   - Implementation phases
3. Reference existing features like `page-editor` for patterns
4. Implement following the workflow steps above
5. Document any deviations in the feature-doc file

## Key References

- **Product Scope:** `PRODUCT.md`
- **Development Guide:** `AGENTS.md`
- **Page Editor Architecture:** `EDITOR.md`
- **Existing Features:** `apps/web/src/features/`
- **Page Editor Content:** `apps/web/src/editor-content/`

## Common Patterns

### State Management
- Server state: TanStack Query
- Client state: Zustand
- Page editor: Custom store with Immer + Zundo

### Styling
- Tailwind CSS v4
- CSS variables for theming (`--xprimary`, `--xbackground`, etc.)
- Never hardcode colors in atoms/sections

### API Design
- Use ORPC for type-safe APIs
- Validate with Zod
- Handle errors with Hono middleware

### Database
- Drizzle ORM with PostgreSQL
- Use `serial` or `uuid` for primary keys
- Generate migrations after schema changes
