# Forms Feature

## Purpose

Forms let a project owner embed reusable contact forms on published pages and
review submissions from a dedicated Forms area in the app sidebar.

The first use case is a contact form for small-business inquiries.

## Product Shape

- Forms are project-level reusable entities.
- Page content should reference a form by `formId`; it should not store the full
  form definition.
- When a user adds a contact form section and the project has no forms yet, the
  app should auto-create a default contact form and attach it to the section.
- The Forms page is the canonical management surface for forms and submissions.
- The page editor may open the same reusable form editor in a dialog for quick
  edits without navigating away.

## MVP Field Model

Use a narrow form builder with generated internal field ids.

Supported field operations:

- Add fields.
- Reorder fields.
- Edit labels, help text, placeholders, required state, and options where
  applicable.
- Delete fields with a warning that old submission values for that field may no
  longer be shown.

Supported field types:

- `text`
- `email`
- `phone`
- `textarea`
- `select`
- `checkbox`

Field ids should be generated and stable. Users see labels, not internal ids.

Example field:

```json
{
  "id": "fld_8xQ2mP",
  "type": "email",
  "label": "Email address",
  "required": true
}
```

## Storage

Use JSONB for the form schema to keep the builder flexible.

Recommended tables:

```text
form
- id uuid primary key
- project_id uuid foreign key -> project.id
- name text not null
- schema jsonb not null
- settings jsonb not null default '{}'
- status text not null default 'active'
- created_at timestamp not null
- updated_at timestamp not null

form_submission
- id uuid primary key
- form_id uuid foreign key -> form.id
- values jsonb not null
- status text not null default 'new'
- submitted_at timestamp not null
```

Submissions store values by stable field id:

```json
{
  "fld_8xQ2mP": "jane@example.com",
  "fld_A91bcD": true
}
```

For MVP, do not store a schema snapshot on submissions. Interpret submissions
through the current form schema. If a field no longer exists in the current
schema, omit that value from display/export rather than deleting it from
`values`.

## Published Page Submission Flow

Published pages are rendered by `apps/renderer` as HTML strings, so embedded
forms should be submitted by a small client script rather than React handlers.

Renderer behavior:

- Always inject `window.__SME_FORMS__`.
- Always load `/assets/forms.v1.js`.
- Default local development API URL is `http://localhost:3000`.

Expected rendered form shape:

```html
<form data-sme-form data-form-id="form_123">
  <input name="fld_name" />
  <input name="fld_email" type="email" />
  <textarea name="fld_message"></textarea>
  <input name="fld_consent" type="checkbox" />
  <button type="submit">Send</button>
  <p data-sme-form-message hidden></p>
</form>
```

`forms.v1.js` posts JSON to:

```text
{PUBLIC_API_BASE_URL}/api/public/forms/{formId}/submissions
```

The public API endpoint should validate the submitted values against the stored
form schema before inserting a submission.

## Deferred Security Hint

For the first pass, origin/project-domain validation can be omitted.

Before production hardening, add validation that checks the request `Origin`
against the submitted form's project subdomain or active custom domain. Without
that check, any site that learns a `formId` can attempt to post submissions.
