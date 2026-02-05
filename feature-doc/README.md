# Feature Documentation Template

Use this template when creating new feature documentation in this folder.

## File Naming

Name your file using kebab-case: `<feature-name>.md`

Examples:
- `form-builder.md`
- `e-commerce.md`
- `appointment-scheduling.md`

## Template

```markdown
# Feature: [Feature Name]

## Overview
Brief description of what this feature does and its value proposition for small business owners.

## Status
- [ ] Planning
- [ ] In Progress
- [ ] Completed
- [ ] On Hold

## Requirements

### Functional Requirements
- [ ] Requirement 1: Description
- [ ] Requirement 2: Description
- [ ] Requirement 3: Description

### Non-Functional Requirements
- Performance: [e.g., page load under 2 seconds]
- Security: [e.g., data encryption, authentication]
- Accessibility: [e.g., WCAG 2.1 AA compliance]
- Browser Support: [e.g., latest 2 versions of major browsers]

## User Stories
As a [type of user], I want [goal] so that [benefit].

## Technical Design

### Frontend
**Location:** `apps/web/src/features/[feature-name]/`

#### Components
- `[ComponentName]` - Description
- `[ComponentName]` - Description

#### State Management
- [ ] TanStack Query for server state
- [ ] Zustand for client state
- [ ] Other: [specify]

#### Routes
- `/[route]` - Description

### Backend
**Location:** `apps/server/`

#### API Endpoints
- `GET /api/[endpoint]` - Description
- `POST /api/[endpoint]` - Description

#### Schemas
Request/response schemas using Zod.

### Database
**Location:** `packages/db/src/schema/`

#### Tables
- `[table_name]` - Description of table and columns

#### Migrations
- [ ] Migration needed: [yes/no]

## Implementation Plan

### Phase 1: Foundation
- [ ] Task 1
- [ ] Task 2

### Phase 2: Core Features
- [ ] Task 3
- [ ] Task 4

### Phase 3: Polish
- [ ] Task 5
- [ ] Task 6

## Testing Strategy
- [ ] Unit tests
- [ ] Integration tests
- [ ] E2E tests
- [ ] Manual testing checklist

## References

### Similar Features
- [Feature name](link-to-feature-doc) - [what to reference]

### External Documentation
- [Link name](url) - [description]

## Notes
Any additional notes, decisions, or context.

## Changelog

### [Date] - [Author]
- [Change description]
```

## Tips

1. **Be specific** about requirements and acceptance criteria
2. **Reference existing features** for patterns and conventions
3. **Update status** as work progresses
4. **Document decisions** and their rationale
5. **Keep it concise** but comprehensive
6. **Review and update** the document as the feature evolves

## Examples in This Project

Look at existing feature documentation for examples:
- [List any existing feature docs here]

---

*This template should be used in conjunction with the `feature-workflow` skill.*
