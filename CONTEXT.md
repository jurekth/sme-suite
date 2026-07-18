# SME Suite Context

Domain language for SME Suite, a website builder for small business owners. This file records product terms that should shape module names, seams, and tests.

## Language

**Site / Project**:
The top-level container for a small business's online presence in the builder.
_Avoid_: account, workspace

**Page**:
A visitor-facing document in a Site / Project, rendered from page content, shared layout, and Branding.
_Avoid_: app shell, dashboard

**Project Settings**:
Operational configuration for a Site / Project that is not part of the Page visual identity.
_Avoid_: branding settings, theme settings

**Project Features**:
Operational switches that enable or hide product capabilities for a Site / Project, such as Forms and Blog.
_Avoid_: nav flags, feature JSON

**Project Domain**:
The web address configuration for a Site / Project, including the platform subdomain, connected custom www domain, DNS status, and the URL used when publishing Pages.
_Avoid_: domain UI state, publishing URL helper

**Branding**:
The visual identity system for Pages, including colors and typography, which may evolve independently from Project Settings.
_Avoid_: theme config, style settings

**Branding Module**:
The deep module that owns Branding defaults, normalization, validation, and conversion into Page theme variables.
_Avoid_: settings helper, CSS helper

**Derived Branding Values**:
Theme values computed from minimal Branding, such as foreground, primary foreground, muted, and border colors.
_Avoid_: persisted branding fields

**Contact**:
The primary CRM record for a person known to a Site / Project. A Lead is represented by a Contact in an active relationship stage, not by a separate record.
_Avoid_: lead row, form submitter

**Contact Point**:
An email address or phone number belonging to a Contact. Normalized Contact Points provide identity matching within a Site / Project.
_Avoid_: email field, form value

**Contact Lifecycle**:
The long-term relationship between the Site / Project and a Contact: Lead, Customer, or Inactive. It is independent from the Contact's current Pipeline Stage.
_Avoid_: form status, pipeline column

**CRM Pipeline**:
The ordered relationship workflow used to manage Contacts in a Site / Project.
_Avoid_: lead table, submission queue

**Pipeline Stage**:
The current handling state of a Contact inside a CRM Pipeline, such as New, Contacted, Qualified, Customer, or Not a Fit.
_Avoid_: lifecycle, task status

**CRM Activity**:
An immutable timeline record describing a Contact event such as a note, Stage change, assignment, or inbound interaction.
_Avoid_: mutable audit text, task

**Contact Origin**:
The source provenance for a Contact, including an integration provider, source kind, external identifier, and source-specific metadata.
_Avoid_: form foreign key, referrer field

## Relationships

- A **Site / Project** has one **Branding** configuration.
- A **Site / Project** has one **Project Settings** record.
- A **Site / Project** has **Project Features** that belong to **Project Settings**.
- A **Site / Project** may have one active **Project Domain** used to publish **Pages**.
- A **Page** is rendered from content, shared layout, and **Branding**.
- **Branding** is stored with the **Site / Project** today, but it is not merely a **Project Settings** field.
- The **Branding Module** owns the canonical Branding shape and Page theme variable generation.
- Branding content should stay minimal for now: persist primary color, background color, heading font, and body font.
- **Derived Branding Values** are computed by the **Branding Module** and should not be stored as user-editable Branding fields until product need is clear.
- A **Site / Project** owns Contacts, CRM Pipelines, Pipeline Stages, CRM Activities, and Contact Origins.
- A **Contact** may have multiple Contact Points and appears at most once per CRM Pipeline.
- A **Contact Lifecycle** records the long-term relationship while a **Pipeline Stage** records the current handling state.
- A **CRM Activity** belongs to one Contact and preserves relationship history.
- A **Contact Origin** belongs to one Contact but never makes the CRM domain depend on the originating feature.

## Example Dialogue

> **Dev:** "When a user changes **Branding**, should that be treated like editing **Project Settings**?"
> **Domain expert:** "No. **Branding** can evolve independently because it affects the **Page** visual system, presets, drafts, generation, and rendering."
>
> **Dev:** "Should Page renderers decide how **Branding** becomes CSS variables?"
> **Domain expert:** "No. The **Branding Module** should own that conversion so all renderers use the same theme variables."
>
> **Dev:** "Do we store foreground and primary foreground as part of **Branding**?"
> **Domain expert:** "No. Store the minimum Branding choices and let **Derived Branding Values** fill in the rest."

## Flagged Ambiguities

- "settings" was used to include both **Project Settings** and **Branding**. Resolved: **Branding** is a first-class product concept that may be stored with the **Site / Project**, but should not be modeled as ordinary **Project Settings**.
- "theme" was used to mean both the Page CSS variables and the user's **Branding** choices. Resolved: **Branding** is the product concept; theme variables are an implementation detail owned by the **Branding Module**.
- "foreground" and "primaryForeground" were stored as Branding fields. Resolved: these are **Derived Branding Values** for now, not part of minimal persisted **Branding**.
