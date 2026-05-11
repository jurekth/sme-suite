# SME Suite Context

Domain language for SME Suite, a website builder for small business owners. This file records product terms that should shape module names, seams, and tests.

## Language

**Site / Project**:
The top-level container for a small business's online presence in the builder.
_Avoid_: account, workspace

**Customer Site**:
The website that visitors see, rendered from a Site / Project's pages, shared layout, and Branding.
_Avoid_: app shell, dashboard

**Project Settings**:
Operational configuration for a Site / Project that is not part of the Customer Site's visual identity.
_Avoid_: branding settings, theme settings

**Project Features**:
Operational switches that enable or hide product capabilities for a Site / Project, such as Forms and Blog.
_Avoid_: nav flags, feature JSON

**Project Domain**:
The web address configuration for a Site / Project, including the platform subdomain, connected custom www domain, DNS status, and the URL used when publishing the Customer Site.
_Avoid_: domain UI state, publishing URL helper

**Branding**:
The visual identity system for a Customer Site, including colors and typography, which may evolve independently from Project Settings.
_Avoid_: theme config, style settings

**Branding Module**:
The deep module that owns Branding defaults, normalization, validation, and conversion into Customer Site theme variables.
_Avoid_: settings helper, CSS helper

**Derived Branding Values**:
Theme values computed from minimal Branding, such as foreground, primary foreground, muted, and border colors.
_Avoid_: persisted branding fields

## Relationships

- A **Site / Project** has one **Branding** configuration.
- A **Site / Project** has one **Project Settings** record.
- A **Site / Project** has **Project Features** that belong to **Project Settings**.
- A **Site / Project** may have one active **Project Domain** used to publish the **Customer Site**.
- A **Customer Site** is rendered from Pages, shared layout, and **Branding**.
- **Branding** is stored with the **Site / Project** today, but it is not merely a **Project Settings** field.
- The **Branding Module** owns the canonical Branding shape and Customer Site theme variable generation.
- Branding content should stay minimal for now: persist primary color, background color, heading font, and body font.
- **Derived Branding Values** are computed by the **Branding Module** and should not be stored as user-editable Branding fields until product need is clear.

## Example Dialogue

> **Dev:** "When a user changes **Branding**, should that be treated like editing **Project Settings**?"
> **Domain expert:** "No. **Branding** can evolve independently because it affects the **Customer Site** visual system, presets, drafts, generation, and rendering."
>
> **Dev:** "Should Customer Site renderers decide how **Branding** becomes CSS variables?"
> **Domain expert:** "No. The **Branding Module** should own that conversion so all renderers use the same theme variables."
>
> **Dev:** "Do we store foreground and primary foreground as part of **Branding**?"
> **Domain expert:** "No. Store the minimum Branding choices and let **Derived Branding Values** fill in the rest."

## Flagged Ambiguities

- "settings" was used to include both **Project Settings** and **Branding**. Resolved: **Branding** is a first-class product concept that may be stored with the **Site / Project**, but should not be modeled as ordinary **Project Settings**.
- "theme" was used to mean both the Customer Site CSS variables and the user's **Branding** choices. Resolved: **Branding** is the product concept; theme variables are an implementation detail owned by the **Branding Module**.
- "foreground" and "primaryForeground" were stored as Branding fields. Resolved: these are **Derived Branding Values** for now, not part of minimal persisted **Branding**.
