# Product Scope: SME Suite Website Builder

## Target Audience
Small Business Owners who need a professional online presence but lack technical expertise or the budget for custom development.

## Core Value Proposition
An intuitive, all-in-one platform to create, manage, and grow a small business website. It combines ease of use with powerful tools for branding and discoverability.

## Planned Features

### 1. Sites / Projects
**Concept:** The top-level container for a business's online presence.
**Example:** "Bob's Auto Repair", "Main Street Bakery"
**Functionality:**
- Create and manage multiple distinct sites from a single dashboard.
- Site-specific settings and configurations.

### 2. Pages
**Concept:** The structural building blocks of each website.
**Example:** Home, About, Contact, Services, Testimonials.
**Functionality:**
- Visual page builder/editor with drag-and-drop.
- Easy navigation management.
- Pre-built templates for common business needs.

### 3. Analytics
**Concept:** Insights into website performance and visitor behavior.
**Functionality:**
- Dashboard showing key metrics (visits, unique visitors, bounce rate).
- Privacy-friendly tracking.
- Actionable insights to improve engagement.

### 4. Branding
**Concept:** Centralized control over the visual identity of the business.
**Functionality:**
- Global settings for Colors (primary, secondary, accent).
- Typography management (font selection, scaling, type scale ratios).
- Logo upload and placement.
- Business slogans and messaging consistency.
- Live preview of theme changes.

### 5. Discoverability (SEO + AI SEO)
**Concept:** Tools to ensure the website is found by potential customers on search engines.
**Functionality:**
- Standard SEO: Meta tags, sitemaps, robots.txt management.
- **AI SEO:**
  - Content optimization suggestions.
  - Keyword strategy generation based on business type.
  - Auto-generated meta descriptions and titles.

### 6. Forms (In Progress)
**Concept:** Built-in form builder for lead capture and customer inquiries.
**Functionality:**
- Visual form builder with drag-and-drop fields.
- Field types: text, email, phone, textarea, select, checkbox, radio.
- Form validation and submission handling.
- Email notifications on form submission.
- Data export capabilities.

### 7. Blog (In Progress)
**Concept:** Simple publishing for business news, updates, and SEO content.
**Functionality:**
- Post management with draft and published states per Site / Project.
- Rich text editor: headings, lists, quotes, links, dividers, and inline formatting.
- Per-post slug for SEO-friendly URLs; first publish date is preserved across edits.
- Content is stored as a portable, editor-independent rich text document
  (owned by `@sme-suite/editor-content`), so rendering and editing can evolve separately.
- Public blog pages on the published site (planned next; not yet rendered).

### 8. CRM (In Progress)
**Concept:** Project-scoped contact management for small businesses.
**Functionality:**
- One Contact record for each person the business knows, with multiple email addresses and phone numbers.
- Pipeline and directory views over the same Contacts; a Lead is a Contact in an active relationship stage, not a separate entity.
- Default relationship stages: New, Contacted, Qualified, Customer, and Not a Fit.
- Long-term Contact lifecycle is tracked separately from the current Pipeline Stage.
- Assignment to Project owners and members.
- Immutable Activity timeline for notes, stage changes, assignments, and future inbound events.
- Source-agnostic Origins and an idempotent intake boundary for future integrations.
- The CRM is developed independently; Forms integration is explicitly deferred until the CRM model is stable.

## Future Scope (Potential)
- **E-commerce:** Simple product listings and checkout.
- **Scheduling:** Appointment booking for service-based businesses.
- **CRM expansion:** Custom pipelines, deals/opportunities, and email synchronization.
- **Media Library:** Centralized asset management with S3 integration.
