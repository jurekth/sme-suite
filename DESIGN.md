# Design Guide

This document is the visual and UX source of truth for Klero. It reflects
the design currently implemented in the web app and editor, and should be kept
updated when the product's visual language changes.

## Design Intent

Klero is a website builder for small business owners. The interface should
feel professional, direct, and approachable rather than decorative or technical.

The current product design has two related visual layers:

- **Product shell:** the Klero app, dashboard, media library, page list,
  settings, and page editor chrome.
- **Page canvas:** the editable page preview and public rendering, controlled by
  each project's branding settings.

Keep these layers visually separate. Builder controls should stay stable and
neutral even when the page theme changes.

## Core Principles

- **Clarity first:** prioritize scanability, obvious actions, and plain labels.
- **Small-business confidence:** use polished, practical surfaces that feel
  dependable, not experimental.
- **Neutral product chrome:** app UI should use quiet monochrome surfaces so
  customer brand colors remain the focus inside the canvas.
- **Theme isolation:** project branding applies only to website content, not to
  the editor shell, sidebar, dialogs, or dashboard controls.
- **Preview fidelity:** page thumbnails, editor canvas, and public rendering
  should use the same content renderer where possible.
- **Responsive by default:** layouts must work on desktop and mobile, with
  explicit editor preview modes for desktop, tablet, and mobile.

## Source Files

Use these files as implementation references:

- `apps/web/src/index.css`: global CSS variables, fonts, Tailwind theme tokens.
- `apps/web/src/components/ui/*`: shadcn-based primitive components.
- `apps/web/src/components/sidebar/*`: authenticated app shell navigation.
- `apps/web/src/routes/index.tsx`: current marketing/landing-page direction.
- `apps/web/src/routes/_authenticated/project.$projectId/*`: dashboard pages.
- `apps/web/src/features/page-editor/*`: interactive page editor UI.
- `packages/editor-content/src`: public/editor content components and theming.

## Typography

The product shell currently loads local fonts in `apps/web/src/index.css`:

- **Raveo:** mapped to `font-sans`; default app body font.
- **Overused Grotesk:** mapped to `font-display`; used for stronger marketing
  display moments.
- **Apfel Grotezk:** loaded as an available local family, currently not the
  global default.

Guidance:

- Use `font-sans` for app UI, dashboard screens, forms, dialogs, and editor
  chrome.
- Use `font-display` for large marketing headlines and distinctive landing-page
  moments.
- Keep dashboard headings compact and functional, usually `text-2xl font-bold`
  or smaller.
- Marketing headings may be larger and tighter, such as `text-5xl`,
  `sm:text-6xl`, `lg:text-7xl`, with `tracking-tight`.
- Page content should use theme fonts from project branding:
  `font-theme-heading` and `font-theme-body`.

## Color System

The product shell is neutral and mostly monochrome:

- Background: white / near-white.
- Foreground: dark neutral, not pure black for body text.
- Primary action: dark neutral (`--primary`) with light foreground.
- Secondary/muted surfaces: light gray neutrals.
- Destructive: red OKLCH token.
- Editor accent: `rgb(73, 155, 255)` via `--page-editor-accent`.

Layer tokens are used for subtle depth:

- `bg-layer-1`: broad light surface.
- `bg-layer-2`: hover or grouped surface.
- `bg-layer-3`: selected or raised control surface.
- `bg-layer-4`: stronger hover state.

Guidance:

- Prefer neutral UI colors for app chrome.
- Use blue sparingly for editor or publish-focused affordances.
- Use semantic colors intentionally: green for live/success, red for
  destructive, yellow/orange for attention or progress, purple only where the
  existing AI SEO language already uses it.
- Do not let generated or customer brand colors leak into the app shell.
- Avoid introducing a new broad color palette unless product scope requires it.

## Shape, Radius, and Surface Treatment

The current UI uses rounded, soft product surfaces:

- Global radius token: `--radius: 0.75rem`.
- Buttons use a squircle treatment with `rounded-2xl` and `.squircle`.
- Dialogs use large radius, commonly `rounded-3xl`.
- Cards and thumbnails commonly use `rounded-xl` or `rounded-2xl`.
- Marketing sections use soft borders, light shadows, and wide max-width
  containers.

Guidance:

- Prefer rounded corners over sharp rectangular UI.
- Use borders and light neutral backgrounds before heavy shadows.
- Use shadows for floating windows, sticky headers, thumbnails, dialogs, and
  overlays where depth communicates stacking.
- Keep destructive confirmation surfaces calm. The action button carries the
  red emphasis.

## Spacing and Layout

Current layout conventions:

- Marketing content max width is commonly `max-w-[1200px]` or `max-w-7xl`.
- Dashboard content commonly uses `max-w-7xl` or `max-w-[1800px]` with `p-6`
  or `p-8`.
- Authenticated app pages use `SiteWrapper` for the sidebar/header shell.
- Section spacing uses larger vertical rhythm, commonly `py-20` or more.
- Cards use `p-6`, compact cards use `p-3` or `p-4`.
- Grids should scale across breakpoints with Tailwind responsive classes.

Guidance:

- Keep page-level actions aligned in a top header row.
- Use `Separator` between page headers and dense content grids.
- Prefer responsive grid layouts over fixed desktop-only arrangements.
- Use empty-state cards or dashed add cards for creation flows.

## Components

Use shadcn UI primitives from `apps/web/src/components/ui` before adding custom
primitives. These components define the product shell language:

- `Button`
- `Card`
- `Dialog`
- `AlertDialog`
- `DropdownMenu`
- `Sidebar`
- `Tabs`
- `Input`
- `Select`
- `Progress`
- `Tooltip`

Button guidance:

- Default button: primary dark neutral action.
- `secondary`: quiet neutral actions.
- `outline`: low-emphasis secondary action.
- `ghost`: navigation, icon buttons, and low-emphasis controls.
- `blue`: editor/publish-style emphasis.
- `purple`: AI-specific emphasis only where already established.
- Keep icon and text spacing consistent with `gap-2`.

Dialog guidance:

- Use rounded, centered dialogs with a muted header band.
- Keep dialog titles direct and action-oriented.
- Confirm destructive actions with `AlertDialog`.
- Do not hide destructive consequences behind ambiguous copy.

## Marketing Site

The landing page currently uses a clean SaaS marketing layout:

- Sticky rounded top navigation with subtle border and shadow.
- Centered hero with large display headline and clear dual CTA.
- Narrow trust/social proof blocks.
- Repeated section wrappers with side borders and divider rails.
- Feature cards with simple product metaphors and neutral surfaces.
- Occasional accent color in feature-specific areas.

Guidance:

- Keep marketing copy practical and small-business focused.
- Use concrete business examples such as auto repair, bakery, salon, dental,
  restaurant, or local services.
- Use visual examples that communicate website building, analytics, branding,
  SEO, forms, media, and publishing.
- Preserve the calm neutral baseline. Accent colors should clarify categories,
  not dominate the page.

## App Shell

Authenticated pages use a left sidebar and top site header:

- Sidebar width is `16rem`; collapsed width is `3rem`.
- On Full HD desktop viewports and larger (`min-width: 1920px`), the app
  sidebar floats as a rounded, shadowed panel inset from the viewport edge.
- Sidebar supports icon collapse and hover-expanded sheet behavior.
- Top header uses `--header-height`, border-bottom, and compact controls.
- Navigation items use Tabler/Lucide icons and active background layers.
- Project switching is a prominent rounded control at the top of the sidebar.

Guidance:

- Keep primary navigation short and task-based: Overview, Pages, Analytics,
  Media, Blog, Branding.
- Use active states with neutral layer backgrounds, not bright color fills.
- Keep sidebar labels concise.
- Avoid placing dense configuration controls in the main nav.

## Dashboard Screens

Dashboard screens currently use cards, grids, and direct data labels:

- Overview: KPI cards, traffic chart, onboarding progress, quick actions.
- Pages: visual page thumbnails, create card, per-card action menu.
- Media: file grid, upload placeholder, search, tabs, and per-file actions.
  Stock-photo discovery opens inline below the toolbar as a compact horizontal
  result row, with an explicit control to expand into a full-screen browser.
- Branding: evolving into visual brand customization cards.

## CRM

The CRM is part of the neutral product shell and must not inherit Project Branding.

- Use one CRM navigation item with Pipeline and Contacts views.
- Pipeline columns use quiet `bg-layer-*` surfaces and compact white Contact cards.
- Keep stage controls explicit and keyboard accessible; drag-and-drop is an enhancement, not the only interaction.
- On small screens, replace the multi-column board with a Stage selector and a single Contact list.
- The Contacts view uses the existing rounded Table treatment on desktop and must remain horizontally usable at smaller widths.
- Contact detail uses a Sheet with identity and Contact Points before the Activity timeline.
- Use green only for converted/customer outcomes. Active and inactive stages remain neutral or muted.
- Creation uses a rounded Dialog with direct labels and a single primary action.
- Empty states should explain the business outcome and provide an obvious Add contact action.

Guidance:

- Put the main page title and primary action in the top row.
- Use cards for grouped metrics, onboarding, and settings.
- Use empty states that tell users what to do next.
- Use thumbnails/previews whenever the object is visual, such as pages or media.
- Use action menus for secondary per-item actions.

## Page Editor

The editor is a workspace, not a dashboard page.

Current structure:

- Top `SiteHeader` with page name, undo/redo, viewport selector, save state,
  preview, copy state, generate, and publish controls.
- Left editor sidebar for Settings, Sections, Pages, and Branding.
- Central scrollable canvas with isolated project theme variables.
- Floating windows for atom/section editing.
- Viewport modes: desktop `100%`, tablet `768px`, mobile `375px`.

Guidance:

- Editor chrome must remain neutral and readable regardless of the page theme.
- Keep contextual controls close to the selected element.
- Use the blue editor accent for selection, publishing, or editor-specific
  affordances.
- Preserve undo/redo expectations when changing editor interactions.
- Keep selection, hover, add controls, and floating windows out of public
  rendering.

## Page Canvas

Pages are rendered through `@sme-suite/editor-content` and themed through
branding CSS variables.

Theme variables include:

- Colors: primary, secondary, accent, background, foreground, muted, border.
- Typography: heading font, body font, base size, type scale.
- Shape: radius.
- Buttons: button style.
- Spacing: container padding, section gap.

Guidance:

- Pure atoms and sections must use `theme-*` utilities for customer-facing
  styling.
- Do not import editor store or builder UI into content components.
- Use `SectionSurface` for section width, padding, background images, and
  spacing.
- Keep section components resilient when slots are empty, but let the editor
  inject slot content during normal operation.
- Public rendering must match the editor canvas as closely as possible without
  editor overlays.

## Branding Experience

Branding is central to the product value proposition. The current editor
branding panel uses visual bento cards and nested panels for:

- Colors.
- Text.
- Buttons.
- Spacing/radius.

Guidance:

- Show previews before exposing detailed controls.
- Use color chips, palette presets, and live canvas updates.
- Keep predefined themes varied enough for different small-business categories.
- Let users experiment without losing page structure.

## Motion and Interaction

Current motion is restrained and functional:

- Sidebar editor panels slide with spring motion.
- Dialogs fade/zoom through shadcn animation classes.
- Cards and buttons use short hover transitions.
- Media thumbnails gently scale on hover.
- Floating windows appear with scale/opacity positioning.

Guidance:

- Use motion to explain spatial relationships or state changes.
- Avoid decorative animation that competes with the user's page content.
- Keep durations short and responsive.
- Preserve accessibility for keyboard focus and reduced-motion expectations.

## Accessibility

Minimum expectations:

- Use semantic buttons and links for interactive elements.
- Provide `sr-only` labels for icon-only controls.
- Preserve visible focus states from shared UI primitives.
- Ensure text has sufficient contrast against product shell surfaces.
- Use `AlertDialog` for destructive confirmations.
- Do not rely on color alone for status; pair with labels or icons.

## Responsive Behavior

Guidance:

- Marketing and dashboard pages must be usable on mobile.
- Navigation should collapse or use mobile sidebar behavior where applicable.
- Dense toolbars should hide secondary text labels on small screens.
- Editor preview widths should stay explicit and centered for tablet/mobile.
- Use responsive grids: one column on mobile, increasing columns at `md`, `lg`,
  `xl`, and `2xl` as needed.

## Do and Do Not

Do:

- Use existing design tokens and shadcn primitives.
- Keep app chrome neutral and stable.
- Use customer branding only inside the site canvas and public renderer.
- Prefer cards, rounded controls, neutral layers, and clear labels.
- Keep visual examples grounded in small-business use cases.

Do not:

- Introduce a separate design system without updating this document.
- Use customer theme variables for dashboard/editor chrome.
- Duplicate content component styling outside `packages/editor-content`.
- Add bright accent colors as defaults for general app UI.
- Put editor-only controls into public rendering.
- Make destructive actions look like ordinary secondary actions.

## Updating This Guide

Update this file when changing:

- Global CSS variables, local fonts, or Tailwind theme tokens.
- Shared UI primitive styling.
- App shell/sidebar/header behavior.
- Page editor visual interaction patterns.
- Page theme variables or public rendering conventions.
- Marketing-page visual direction.
