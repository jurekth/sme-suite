# Project Assistant

## Purpose

The Project Assistant is a project-aware chat experience for SME Suite. It helps
users improve a project, website, audience reach, content, credibility,
discoverability, and operations using the data already stored for that project.

The project may represent a business, NGO, creator, hobby, community group, or
local service. The assistant should have a clear project focus without becoming
an artificially restricted chatbot.

## V1 Product Shape

- The assistant is project-wide, not editor-specific.
- The first UI is a standalone authenticated project page:

```text
/project/$projectId/assistant
```

- The page is shown in the project sidebar as `Assistant`.
- V1 includes multiple chat threads.
- Threads are private per user inside a project.
- The UI supports:
  - thread list
  - new thread
  - chat panel
  - streaming assistant responses
  - stop/cancel while streaming
  - basic Markdown rendering for assistant messages
- The assistant is read-only in V1. It may suggest changes, but it must not
  update project settings, pages, forms, media, blog posts, or analytics.

## Assistant Scope

The assistant should answer questions like:

- "How can I get more customers?"
- "What should I improve before publishing?"
- "What content should I create next?"
- "How can I improve discoverability?"
- "Draft better homepage copy."
- "How can I make this project more trustworthy?"

The assistant should ground advice in the current project context when
available. It may answer adjacent practical questions, but should steer back to
the user's project when useful.

Suggested system role:

```text
You are the user's project-aware assistant for SME Suite. Help them improve
their project, website, audience reach, content, credibility, discoverability,
and operations. The project may represent a business, NGO, creator, hobby,
community group, or local service. Ground advice in the current project context
when available. You may answer adjacent practical questions, but steer back to
the project when useful.
```

## Data Access Rules

V1 uses a server-built curated project summary. Do not send raw project objects
or full builder documents to the model.

Every assistant procedure must:

- require an authenticated session
- verify project ownership with the existing `assertOwnedProject(projectId,
  userId)` pattern
- scope reads and writes by both `projectId` and `userId`

### Include In Context

Required context:

- project name
- project description
- publishing status and published date
- subdomain/custom domain status if already available cheaply
- project settings
- project settings `profile`
- branding settings
- page metadata only:
  - page name
  - slug
  - updated date
- forms metadata:
  - name
  - status
  - field labels
  - field types
  - required flags
  - field count
  - notification email presence as a boolean
- media aggregate metadata:
  - total count
  - count by type
  - status counts
  - image alt-text completeness
  - recent filenames if useful
- blog metadata:
  - title
  - slug
  - status
  - excerpt length
  - created, updated, and published dates
- best-effort 30-day analytics aggregates:
  - visitors
  - pageviews
  - bounce rate
  - average duration
  - top pages
  - top sources
  - top devices/countries if useful

### Exclude From Context

V1 must not include:

- page content
- full builder JSON
- selected editor state
- editor node data
- raw form submissions
- lead names, emails, phone numbers, or submitted messages
- raw analytics events, sessions, or user agents
- media signed URLs
- S3 bucket names or keys
- file contents
- image analysis
- blog post content
- subscription or billing context
- app route whitelist or generated internal navigation links

Analytics context is optional. If analytics fetching fails, continue without it
and mark analytics as unavailable in the internal context.

## Project Profile Settings

Do not create a separate Business Profile entity in V1. Extend the existing
project settings JSON with a broad `profile` section.

Recommended domain shape:

```ts
profile?: {
  category?: string;
  audience?: string;
  location?: string;
  offerings?: string[];
  goals?: string[];
}
```

The settings UI should add these fields to the existing General settings tab.

V1 editing behavior:

- `category`, `audience`, and `location` are simple text inputs or textareas.
- `offerings` is edited as multiline text, one item per line.
- `goals` is edited as multiline text, one item per line.
- Empty lines are ignored.
- The assistant may suggest profile values, but must not save them
  automatically.

## Persistence

V1 supports multiple threads.

Recommended tables:

```text
assistant_thread
- id uuid primary key
- project_id uuid not null references project.id on delete cascade
- user_id text/uuid not null references user.id on delete cascade
- title text not null default 'New chat'
- created_at timestamp not null default now()
- updated_at timestamp not null default now()

assistant_message
- id uuid primary key
- thread_id uuid not null references assistant_thread.id on delete cascade
- role text not null -- 'user' | 'assistant'
- content text not null
- finish_reason text -- 'complete' | 'aborted' | 'error'
- metadata jsonb not null default '{}'
- created_at timestamp not null default now()
```

Thread behavior:

- Threads are sorted by `updatedAt` descending.
- `New chat` creates a fresh thread.
- If no thread exists for the project/user, create one automatically.
- Thread title starts as `New chat`.
- After the first user message, derive the title from that message, trimmed to a
  short length such as 48 characters.
- Do not generate titles with a second AI call in V1.
- No rename, delete, archive, pinning, sharing, or search in V1.

Important: schema files may be edited by agents, but Drizzle migration commands
must be run manually by the user according to the repository safety rule.

## API Design

Add an `assistant` router to the existing oRPC app router.

Use normal oRPC procedures for non-streaming operations:

- `assistant.listThreads`
- `assistant.getThread`
- `assistant.createThread`

Use an oRPC streaming/event-iterator procedure for message generation:

- `assistant.sendMessage`

The streaming procedure should:

1. Authenticate the user through the existing protected procedure middleware.
2. Verify the project with `assertOwnedProject`.
3. Verify the thread belongs to the current `projectId` and `userId`.
4. Validate the user message with a 4,000 character max length.
5. Save the user message before model generation.
6. Build the curated project context.
7. Load the full current thread history.
8. Reject oversized context with a typed `CONTEXT_TOO_LARGE` error instead of
   silently truncating.
9. Stream assistant tokens/events to the client.
10. Save the final assistant message after completion.

Failure behavior:

- If generation fails before useful output, keep the saved user message and do
  not save a generic assistant failure message.
- If generation fails after partial output, save the partial assistant message
  with `finishReason: "error"`.
- If the user stops generation, save the partial assistant message with
  `finishReason: "aborted"`.

No rate limit is required in V1. Keep input and context-size limits.

## AI Provider

Reuse the existing OpenRouter configuration:

- `OPENROUTER_API_KEY`
- `OPENROUTER_MODEL`
- `OPENROUTER_HTTP_REFERER`

Do not add a separate assistant model env var in V1.

The current page generator uses `@tanstack/ai` and
`@tanstack/ai-openrouter`; the assistant should reuse the same provider family
unless implementation details require a small wrapper for streaming.

## Frontend Design

The assistant page should follow the neutral product shell from `DESIGN.md`.

Recommended layout:

- page header with title `Assistant`
- two-column workspace on desktop:
  - thread list sidebar
  - chat panel
- stacked layout on smaller screens if needed
- empty-state prompt suggestions:
  - `How can I get more customers?`
  - `What should I improve before publishing?`
  - `Suggest better homepage copy.`
  - `How can I improve discoverability?`

Message rendering:

- User messages render as plain text.
- Assistant messages render basic Markdown.
- Add a Markdown renderer dependency, such as `react-markdown`.
- Raw HTML must stay disabled.
- Links should be rendered safely if produced, but V1 does not intentionally
  give the model route links.

Streaming UX:

- Show partial assistant output as it streams.
- Show a `Stop` control while streaming.
- Use `AbortController` on the client.
- Keep the partial message visible after stopping.

## Implementation Plan

1. Extend the project settings domain model with `profile`.
2. Add General settings form fields for `profile`.
3. Add assistant thread/message schema files.
4. Add assistant contract schemas in `packages/api`.
5. Add assistant server router and context builder in `apps/server`.
6. Wire assistant into `appContract` and `appRouter`.
7. Add the assistant route at `/project/$projectId/assistant`.
8. Add an Assistant sidebar item.
9. Add the chat UI, thread list, streaming client, stop behavior, and Markdown
   rendering.
10. Run type checks and targeted tests.
11. Prepare manual migration instructions for the user.

## Deferred

- Editor/page-node context.
- Full page content inspection.
- Direct apply buttons or assistant-initiated mutations.
- Saving profile fields from chat.
- Raw form submission analysis.
- Raw analytics event analysis.
- Subscription-aware assistant behavior.
- Persistent rate limiting.
- Thread rename/delete/archive/search.
- Shared team-visible assistant threads.
- App route whitelist and internal navigation links.
- Image/file analysis.
