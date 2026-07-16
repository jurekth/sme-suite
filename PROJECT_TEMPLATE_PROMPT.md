# SaaS Starter Scaffold Prompt

Use this prompt with an agent (e.g. opencode, Claude, Cursor) to bootstrap a simple authenticated CRUD SaaS that mirrors the API structure and integration patterns of `sme-suite`. Fill in `{{PROJECT_NAME}}` and `{{SCOPE_NAME}}` before running it.

---

## Prompt

You are scaffolding a new SaaS monorepo called **{{PROJECT_NAME}}**. It is a simple authenticated CRUD app — no billing, no queues, no email, no media pipeline, no custom domains. The tech stack is Bun, TypeScript (strict), Turbo, React 19, Vite, TanStack Router + Query, Tailwind CSS v4, shadcn/ui, Hono, ORPC, Better Auth, Drizzle ORM (PostgreSQL on Neon), and Zod.

The architecture is **contract-first**: one package owns the API surface as typed contracts, the server implements those contracts, the web client consumes the inferred router type. The same Zod schemas and branded IDs flow through every layer with no duplication. Follow every section below exactly.

### 1. Monorepo Layout

Create a Turbo + Bun workspace monorepo with this shape:

```
{{PROJECT_NAME}}/
  apps/
    web/        # React 19 + Vite + TanStack Router + Query + Tailwind v4 + shadcn/ui
    server/     # Hono + ORPC handlers + Better Auth server
  packages/
    api/        # ORPC contracts — the single source of truth for the API surface
    db/         # Drizzle ORM schema, migrations, and the `db` client (Neon)
    auth/       # Better Auth server instance (drizzle adapter)
    domain/     # Branded IDs and shared Zod schemas
    env/        # @t3-oss/env-core env loaders (server / web)
    config/     # Shared tsconfig base, server, web
  turbo.json
  package.json
  tsconfig.json
```

Workspace package names use the `@{{SCOPE_NAME}}/*` scope (e.g. `@{{SCOPE_NAME}}/db`, `@{{SCOPE_NAME}}/api`). The root `package.json` uses Bun workspaces with a `catalog:` for shared dep versions:

```json
{
  "private": true,
  "workspaces": {
    "packages": ["apps/*", "packages/*"],
    "catalog": {
      "zod": "^4.1.13",
      "hono": "^4.8.2",
      "@orpc/server": "^1.12.2",
      "@orpc/client": "^1.12.2",
      "@orpc/openapi": "^1.12.2",
      "@orpc/zod": "^1.12.2",
      "@orpc/contract": "^1.13.2",
      "better-auth": "^1.6.4",
      "drizzle-orm": "^0.45.1",
      "drizzle-zod": "^0.8.3",
      "vite": "^6.2.2",
      "typescript": "^7.0.1-rc",
      "@types/bun": "^1.3.4"
    }
  },
  "type": "module",
  "scripts": {
    "dev": "turbo dev",
    "build": "turbo build",
    "check-types": "turbo check-types",
    "dev:web": "turbo -F @{{SCOPE_NAME}}/web dev",
    "dev:server": "turbo -F @{{SCOPE_NAME}}/server dev",
    "db:push": "turbo -F @{{SCOPE_NAME}}/db db:push",
    "db:generate": "turbo db:generate",
    "db:migrate": "turbo -F @{{SCOPE_NAME}}/db db:migrate",
    "db:studio": "turbo -F @{{SCOPE_NAME}}/db db:studio"
  },
  "packageManager": "bun@1.3.5",
  "devDependencies": {
    "turbo": "^2.9.6",
    "typescript": "catalog:",
    "@types/bun": "catalog:",
    "@{{SCOPE_NAME}}/config": "workspace:*"
  }
}
```

`turbo.json` tasks: `dev` (cache:false, persistent), `build` (dependsOn `^build`, outputs `dist/**`), `check-types` (dependsOn `^check-types`), and the `db:*` tasks (cache:false, persistent). List every env var under `globalPassThroughEnv` (`DATABASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `CORS_ORIGIN`, `VITE_SERVER_URL`, `NODE_ENV`).

### 2. Shared Config (`packages/config`)

- `tsconfig.base.json`: `target: ESNext`, `module: ESNext`, `moduleResolution: bundler`, `strict: true`, `verbatimModuleSyntax: true`, `noUncheckedIndexedAccess: true`, `noUnusedLocals: true`, `noUnusedParameters: true`, `skipLibCheck: true`, `types: ["bun"]`.
- `tsconfig.server.json`: extends base, adds `jsx: react-jsx`, `jsxImportSource: hono/jsx`, `types: ["bun"]`.
- `tsconfig.web.json`: extends base, adds `lib: ["ESNext","DOM","DOM.Iterable"]`, `jsx: react-jsx`, `types: ["vite/client"]`.
- Root `tsconfig.json` is just `{ "extends": "@{{SCOPE_NAME}}/config/tsconfig.base.json" }`.

### 3. Environment (`packages/env`)

Use `@t3-oss/env-core`. Export two entry points from `package.json`:

- `./server` — server env:
  ```ts
  import "dotenv/config";
  import { createEnv } from "@t3-oss/env-core";
  import { z } from "zod";

  export const env = createEnv({
    server: {
      DATABASE_URL: z.string().url(),
      BETTER_AUTH_SECRET: z.string().min(1),
      BETTER_AUTH_URL: z.string().url(),
      CORS_ORIGIN: z.string().min(1).refine(
        (v) => v.split(",").every((p) => p.trim() === "" || z.url().safeParse(p.trim()).success),
        "CORS_ORIGIN must be a comma-separated list of URLs",
      ),
    },
    runtimeEnv: process.env,
    emptyStringAsUndefined: true,
  });
  ```
- `./web` — client env (VITE_* prefix):
  ```ts
  import { createEnv } from "@t3-oss/env-core";
  import { z } from "zod";

  export const env = createEnv({
    clientPrefix: "VITE_",
    client: { VITE_SERVER_URL: z.string().url() },
    runtimeEnv: import.meta.env,
    emptyStringAsUndefined: true,
  });
  ```

### 4. Domain (`packages/domain`)

Pure TypeScript + Zod, no other workspace deps. Contains:

- **Branded IDs** in `src/ids.ts`:
  ```ts
  import z from "zod";

  export const UserIdSchema = z.string().brand("UserId");
  export type UserId = z.infer<typeof UserIdSchema>;

  export const ProjectIdSchema = z.uuid().brand("ProjectId");
  export type ProjectId = z.infer<typeof ProjectIdSchema>;
  ```
  Export both the schema and inferred type for every entity. Use `z.uuid().brand(...)` for app-owned entities and `z.string().brand("UserId")` for the Better Auth user ID.
- **Shared value-object schemas** used by both the API contracts and the DB columns (e.g. `ProjectNameSchema`, `SlugSchema`). Keep these here so there is one definition.
- `src/index.ts` re-exports everything.

This package must not import `db`, `api`, or `auth`.

### 5. Database (`packages/db`)

- Drizzle ORM over Neon: `@neondatabase/serverless` + `drizzle-orm/neon-http` with `ws` for the websocket constructor.
- `src/index.ts`:
  ```ts
  import { neon, neonConfig } from "@neondatabase/serverless";
  import { env } from "@{{SCOPE_NAME}}/env/server";
  import { drizzle } from "drizzle-orm/neon-http";
  import ws from "ws";
  import * as schema from "./schema";

  neonConfig.webSocketConstructor = ws;

  const sql = neon(env.DATABASE_URL);
  export type Db = ReturnType<typeof drizzle>;
  export const db: Db = drizzle(sql, { schema });
  ```
- `src/schema/` is split by feature: `auth.ts` (Better Auth tables), `<entity>.ts` per app entity. Re-export all from `src/schema/index.ts`.
- Better Auth tables in `schema/auth.ts` (`user`, `session`, `account`, `verification`) — `text` PKs, `userId` FK with `onDelete: cascade`, timestamps with `.$onUpdate(() => new Date())`.
- App entity tables use `uuid("id").$type<IdType>().primaryKey().defaultRandom()` and reference `user.id` for ownership. Define `relations()` for every table so `db.query.*` supports nested reads.
- `drizzle.config.ts` loads `.env` from `apps/server/.env`, points at `./src/schema`, output `./src/migrations`, dialect `postgresql`.
- `package.json` exposes `db:push`, `db:generate`, `db:studio`, `db:migrate` scripts and depends on `@{{SCOPE_NAME}}/env` and `@{{SCOPE_NAME}}/domain`.

### 6. Auth (`packages/auth`)

Single Better Auth instance exported from `src/index.ts`:

```ts
import { db } from "@{{SCOPE_NAME}}/db";
import * as authSchema from "@{{SCOPE_NAME}}/db/schema/auth";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { env } from "@{{SCOPE_NAME}}/env/server";

export const auth = betterAuth({
  baseURL: env.BETTER_AUTH_URL,
  database: drizzleAdapter(db, { provider: "pg", schema: authSchema }),
  trustedOrigins: env.CORS_ORIGIN.split(",").map((o) => o.trim()),
  emailAndPassword: { enabled: true },
  advanced: {
    defaultCookieAttributes: { sameSite: "lax", secure: false, httpOnly: true },
  },
});
```

No Stripe plugin, no email hooks, no verification flow. Just email/password auth. If you later need password reset / verification emails, wire `sendResetPassword` / `sendVerificationEmail` to `console.log` stubs (no email package).

### 7. API Contracts (`packages/api`) — the heart of the architecture

This package is the **single source of truth** for the API surface. Server handlers implement these contracts; the web client consumes the inferred router type. Never duplicate input/output schemas in `apps/server` or `apps/web`.

**`src/routers/base.ts`** — the authorized contract base shared by every protected procedure:

```ts
import { oc } from "@orpc/contract";

export const authorizedContractBase = oc.errors({
  UNAUTHORIZED: { message: "User is not authorized" },
  FORBIDDEN: { message: "User does not have access to this resource" },
});
```

**`src/routers/<entity>.ts`** — one file per entity. Define Zod input/output schemas (reusing `@{{SCOPE_NAME}}/domain` IDs and value objects), then build procedures:

```ts
import z from "zod";
import { authorizedContractBase } from "./base";
import { ProjectIdSchema, UserIdSchema } from "@{{SCOPE_NAME}}/domain";

const projectSelectSchema = z.object({
  id: ProjectIdSchema,
  name: z.string(),
  userOwnerId: UserIdSchema,
  createdAt: z.date(),
  updatedAt: z.date(),
});

const projectInsertSchema = z.object({ name: z.string().min(1).max(100) });
const projectUpdateSchema = z.object({
  id: ProjectIdSchema,
  name: z.string().min(1).max(100).optional(),
});

const getAll = authorizedContractBase
  .input(z.void())
  .output(z.array(projectSelectSchema));

const create = authorizedContractBase
  .errors({ FAILED_TO_CREATE: { message: "Could not create project" } })
  .input(projectInsertSchema)
  .output(projectSelectSchema);

const getOne = authorizedContractBase
  .errors({ NOT_FOUND: { message: "Project not found" } })
  .input(z.object({ id: ProjectIdSchema }))
  .output(projectSelectSchema);

const update = authorizedContractBase
  .errors({
    NOT_FOUND: { message: "Project not found" },
    FAILED_TO_UPDATE: { message: "Failed to update project" },
  })
  .input(projectUpdateSchema)
  .output(projectSelectSchema);

const remove = authorizedContractBase
  .errors({
    NOT_FOUND: { message: "Project not found" },
    FAILED_TO_DELETE: { message: "Failed to delete project" },
  })
  .input(z.object({ id: ProjectIdSchema }))
  .output(z.object({ success: z.boolean() }));

export const projectContract = { getAll, create, getOne, update, delete: remove };
```

Rules:
- Every protected procedure starts from `authorizedContractBase` so `UNAUTHORIZED`/`FORBIDDEN` are always present in the error union.
- Declare per-procedure `.errors({...})` with a message per code. These become the discriminable error union on the client.
- Output schemas must match the Drizzle row shape (`z.date()` for timestamps, `.nullable().optional()` for optional columns). Define explicit `xxxSelectSchema` — don't rely on `drizzle-zod` inference.
- `src/routers/index.ts` exports `appContract` as a plain object grouping feature contracts, and re-exports `authorizedContractBase`:
  ```ts
  import { projectContract } from "./project";
  export const appContract = { project: projectContract };
  export { authorizedContractBase } from "./base";
  ```
- Package depends on `@orpc/server`, `@orpc/contract`, `@orpc/zod`, `zod`, and `@{{SCOPE_NAME}}/domain`. It does NOT depend on `db`, `auth`, or `apps/server`.

### 8. Server (`apps/server`) — Hono + ORPC wiring

**`src/context.ts`** — resolve the Better Auth session per request:

```ts
import type { Context as HonoContext } from "hono";
import { auth } from "@{{SCOPE_NAME}}/auth";

export type CreateContextOptions = { context: HonoContext };

export async function createContext({ context }: CreateContextOptions) {
  const session = await auth.api.getSession({ headers: context.req.raw.headers });
  return { session, headers: context.req.raw.headers };
}

export type Context = Awaited<ReturnType<typeof createContext>>;
```

**`src/auth.ts`** — build the ORPC procedure middleware on top of `appContract`:

```ts
import { implement } from "@orpc/server";
import { appContract } from "@{{SCOPE_NAME}}/api/routers/index";
import { db } from "@{{SCOPE_NAME}}/db";
import { project } from "@{{SCOPE_NAME}}/db/schema/project";
import type { ProjectId, UserId } from "@{{SCOPE_NAME}}/domain";
import { and, eq } from "drizzle-orm";
import type { Context } from "./context";

const authMiddleware = implement(appContract)
  .$context<Context>()
  .middleware(async ({ context, next, errors }) => {
    if (!("UNAUTHORIZED" in errors)) throw new Error("Contract missing UNAUTHORIZED");
    if (!context.session?.user) throw errors.UNAUTHORIZED();
    return next({
      context: {
        session: {
          ...context.session,
          user: { ...context.session.user, id: context.session.user.id as UserId },
        },
      },
    });
  });

export const publicProcedure = implement(appContract).$context<Context>();
export const protectedProcedure = publicProcedure.use(authMiddleware);

/**
 * Ownership check. Throws `forbidden()` (the contract's NOT_FOUND or FORBIDDEN
 * constructor) when the user doesn't own the resource. Returns the row.
 */
export async function assertOwned(
  projectId: ProjectId,
  userId: UserId,
  forbidden: () => unknown,
) {
  const found = await db.query.project.findFirst({ where: eq(project.id, projectId) });
  if (!found || found.userOwnerId !== userId) throw forbidden();
  return found;
}
```

**`src/<entity>.ts`** — one handler file per entity. Each handler is `protectedProcedure.<contractPath>.handler(...)`:

```ts
import { db } from "@{{SCOPE_NAME}}/db";
import { project } from "@{{SCOPE_NAME}}/db/schema/project";
import { eq } from "drizzle-orm";
import { protectedProcedure, assertOwned } from "./auth";

export const getAllProjects = protectedProcedure.project.getAll
  .handler(async ({ context }) => {
    return await db.select().from(project)
      .where(eq(project.userOwnerId, context.session.user.id));
  });

export const createProject = protectedProcedure.project.create
  .handler(async ({ input, context }) => {
    const [created] = await db.insert(project).values({
      userOwnerId: context.session.user.id,
      name: input.name,
    }).returning();
    if (!created) throw new Error("Failed to create project");
    return created;
  });

export const getOneProject = protectedProcedure.project.getOne
  .handler(async ({ input, context, errors }) => {
    return await assertOwned(input.id, context.session.user.id, errors.NOT_FOUND);
  });

export const updateProject = protectedProcedure.project.update
  .handler(async ({ input, context, errors }) => {
    await assertOwned(input.id, context.session.user.id, errors.NOT_FOUND);
    const { id, ...data } = input;
    const [updated] = await db.update(project).set(data)
      .where(eq(project.id, id)).returning();
    if (!updated) throw errors.NOT_FOUND();
    return updated;
  });

export const deleteProject = protectedProcedure.project.delete
  .handler(async ({ input, context, errors }) => {
    await assertOwned(input.id, context.session.user.id, errors.NOT_FOUND);
    await db.delete(project).where(eq(project.id, input.id));
    return { success: true };
  });
```

**`src/implement.ts`** — assemble the router and export the client type:

```ts
import { type RouterClient } from "@orpc/server";
import {
  createProject, getAllProjects, getOneProject, updateProject, deleteProject,
} from "./project";
import { publicProcedure } from "./auth";

export const appRouter = publicProcedure.router({
  project: {
    create: createProject,
    getAll: getAllProjects,
    getOne: getOneProject,
    update: updateProject,
    delete: deleteProject,
  },
});

export type AppRouter = typeof appRouter;
export type AppRouterClient = RouterClient<typeof appRouter>;
```

**`src/index.ts`** — the Hono app:

```ts
import { OpenAPIHandler } from "@orpc/openapi/fetch";
import { OpenAPIReferencePlugin } from "@orpc/openapi/plugins";
import { RPCHandler } from "@orpc/server/fetch";
import { ZodToJsonSchemaConverter } from "@orpc/zod/zod4";
import { auth } from "@{{SCOPE_NAME}}/auth";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { logger } from "hono/logger";
import { createContext } from "./context";
import { appRouter } from "./implement";
import { env } from "@{{SCOPE_NAME}}/env/server";

const app = new Hono();
app.use(logger());
app.use("/*", cors({
  origin: (origin) => {
    const allowed = env.CORS_ORIGIN.split(",").map((o) => o.trim());
    return allowed.includes(origin ?? "") ? origin : allowed[0]!;
  },
  allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"],
  allowHeaders: ["Content-Type", "Authorization"],
  credentials: true,
}));

// Better Auth handler — mounted BEFORE the ORPC catch-all.
app.on(["POST", "GET", "OPTIONS"], "/api/auth/*", (c) => auth.handler(c.req.raw));

const apiHandler = new OpenAPIHandler(appRouter, {
  plugins: [new OpenAPIReferencePlugin({ schemaConverters: [new ZodToJsonSchemaConverter()] })],
});
const rpcHandler = new RPCHandler(appRouter);

app.use("/*", async (c, next) => {
  const context = await createContext({ context: c });
  const rpcResult = await rpcHandler.handle(c.req.raw, { prefix: "/rpc", context });
  if (rpcResult.matched) return c.newResponse(rpcResult.response.body, rpcResult.response);
  const apiResult = await apiHandler.handle(c.req.raw, { prefix: "/api-reference", context });
  if (apiResult.matched) return c.newResponse(apiResult.response.body, apiResult.response);
  await next();
});

app.get("/", (c) => c.text("OK"));

export default { port: 3000, hostname: "0.0.0.0", fetch: app.fetch };
```

**`package.json`** exports `./orpc` → `./src/implement.ts` so the web app can import `AppRouterClient`:

```json
{
  "name": "@{{SCOPE_NAME}}/server",
  "type": "module",
  "exports": { "./orpc": { "default": "./src/implement.ts" } },
  "scripts": {
    "dev": "bun run --hot src/index.ts",
    "build": "tsdown",
    "check-types": "tsc --noEmit"
  },
  "dependencies": {
    "@orpc/openapi": "catalog:", "@orpc/server": "catalog:", "@orpc/zod": "catalog:",
    "@{{SCOPE_NAME}}/api": "workspace:*", "@{{SCOPE_NAME}}/auth": "workspace:*",
    "@{{SCOPE_NAME}}/db": "workspace:*", "@{{SCOPE_NAME}}/domain": "workspace:*",
    "@{{SCOPE_NAME}}/env": "workspace:*",
    "better-auth": "catalog:", "drizzle-orm": "catalog:", "hono": "catalog:", "zod": "catalog:"
  }
}
```

Key wiring points:
1. Better Auth's `auth.handler` runs on `/api/auth/*` as a plain Hono route, before the ORPC catch-all.
2. The ORPC catch-all builds `context` (resolves session), then tries `rpcHandler` at `/rpc` and `apiHandler` at `/api-reference`. Whichever matches returns; otherwise Hono continues.
3. `protectedProcedure` narrows `context.session.user.id` to the branded `UserId` so every handler gets a typed user.
4. Handlers throw contract errors (`throw errors.NOT_FOUND()`) — ORPC translates these to the proper HTTP status and the client sees them in the typed error union.
5. `AppRouterClient` is the type the web app uses to type the ORPC client end-to-end.

### 9. Web (`apps/web`)

#### 9.1 Vite config

`vite.config.ts` — Vite + React + Tailwind v4 + TanStack Router. Aliases `@/*` → `./src/*` and `@f/*` → `./src/features/*`. Validate `VITE_SERVER_URL` at config time (throw if missing). Dev server on port 3001; optional `/backend` proxy → `localhost:3000`.

```ts
import tailwindcss from "@tailwindcss/vite";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import react from "@vitejs/plugin-react";
import path from "node:path";
import { defineConfig, loadEnv } from "vite";

function validateClientEnv(mode: string) {
  const env = loadEnv(mode, __dirname, "VITE_");
  if (!env.VITE_SERVER_URL?.trim()) {
    throw new Error("Missing VITE_SERVER_URL — Vite embeds VITE_* at build time.");
  }
}

export default defineConfig(({ mode }) => {
  validateClientEnv(mode);
  return {
    plugins: [tailwindcss(), tanstackRouter({}), react()],
    resolve: { alias: { "@": path.resolve(__dirname, "./src"), "@f": path.resolve(__dirname, "./src/features") } },
    server: { port: 3001, host: "0.0.0.0" },
  };
});
```

#### 9.2 ORPC client + QueryClient (`src/utils/orpc.ts`)

Single source of truth for the ORPC client and the `QueryClient`. The `orpc` utils wrap the typed client so queries/mutations get correct cache keys automatically.

```ts
import type { AppRouterClient } from "@{{SCOPE_NAME}}/server/orpc";
import { createORPCClient } from "@orpc/client";
import { RPCLink } from "@orpc/client/fetch";
import { createTanstackQueryUtils } from "@orpc/tanstack-query";
import { env } from "@{{SCOPE_NAME}}/env/web";
import { QueryCache, QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
  queryCache: new QueryCache({
    onError: (error) => console.error("Query error:", error),
  }),
});

export const link = new RPCLink({
  url: `${env.VITE_SERVER_URL}/rpc`,
  fetch: (url, options) => fetch(url, { ...options, credentials: "include" }),
});

export const client: AppRouterClient = createORPCClient(link);
export const orpc = createTanstackQueryUtils(client);
```

Rules:
- **Never call the raw `client` for queries/mutations.** Always go through `orpc.<feature>.<procedure>.queryOptions(...)` / `.mutationOptions(...)` / `.key(...)` so cache keys are correct and consistent.
- The `AppRouterClient` type flows from `@{{SCOPE_NAME}}/server/orpc` → `createORPCClient` → `createTanstackQueryUtils`, so every `orpc.project.create.call(...)` is fully typed (input, output, error union).

#### 9.3 Auth client (`src/lib/auth-client.ts`)

```ts
import { env } from "@{{SCOPE_NAME}}/env/web";
import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient({
  baseURL: env.VITE_SERVER_URL,
  fetchOptions: { credentials: "include", cache: "reload" },
  session: { cookieCache: { enabled: true, maxAge: 300 } },
});
```

#### 9.4 Session cache (`src/lib/session-cache.ts`)

Cache the Better Auth session in the QueryClient so route guards and components share one fetch per page load.

```ts
import type { QueryClient } from "@tanstack/react-query";
import { authClient } from "@/lib/auth-client";

export const sessionQueryKey = ["auth", "session"] as const;

export async function getCachedSession(queryClient: QueryClient) {
  return queryClient.ensureQueryData({
    queryKey: sessionQueryKey,
    staleTime: 60_000,
    queryFn: async () => {
      const session = await authClient.getSession();
      return session.data ?? null;
    },
  });
}
```

#### 9.5 Router wiring (`src/main.tsx` + `src/routes/__root.tsx`)

`main.tsx` creates the router once and registers its type so `useParams`/`useRouteContext` are typed:

```tsx
import { QueryClientProvider } from "@tanstack/react-query";
import { RouterProvider, createRouter } from "@tanstack/react-router";
import ReactDOM from "react-dom/client";
import Loader from "./components/loader";
import { routeTree } from "./routeTree.gen";
import { orpc, queryClient } from "./utils/orpc";

const router = createRouter({
  routeTree,
  defaultPreload: "intent",
  defaultPendingComponent: () => <Loader />,
  context: { orpc, queryClient },
  Wrap: function WrapComponent({ children }: { children: React.ReactNode }) {
    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
  },
});

declare module "@tanstack/react-router" {
  interface Register { router: typeof router; }
}

ReactDOM.createRoot(document.getElementById("app")!).render(<RouterProvider router={router} />);
```

`routes/__root.tsx` exposes the ORPC utils + `queryClient` on the router context via `createRootRouteWithContext<RouterAppContext>()`:

```tsx
import { HeadContent, Outlet, createRootRouteWithContext } from "@tanstack/react-router";
import type { QueryClient } from "@tanstack/react-query";
import { orpc } from "@/utils/orpc";
import "../index.css";

export interface RouterAppContext {
  orpc: typeof orpc;
  queryClient: QueryClient;
}

export const Route = createRootRouteWithContext<RouterAppContext>()({
  component: RootComponent,
  head: () => ({ meta: [{ title: "{{PROJECT_NAME}}" }] }),
});

function RootComponent() {
  return (
    <>
      <HeadContent />
      <div className="flex flex-col h-screen overflow-x-hidden bg-background">
        <Outlet />
      </div>
    </>
  );
}
```

#### 9.6 Authenticated layout (`src/routes/_authenticated.tsx`)

The `_authenticated` layout runs `beforeLoad`, reads the cached session, and redirects to `/login` if missing. It is the parent of every protected route.

```tsx
import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { getCachedSession } from "@/lib/session-cache";

export const Route = createFileRoute("/_authenticated")({
  beforeLoad: async ({ context }) => {
    const session = await getCachedSession(context.queryClient);
    if (!session) throw redirect({ to: "/login" });
  },
  component: () => <Outlet />,
});
```

#### 9.7 Route loaders + child routes

Each entity route uses a `loader` to prefetch the entity into the QueryClient before render, so the child component can `useSuspenseQuery` without a flash:

```tsx
// routes/_authenticated/project.$projectId.tsx
import { createFileRoute, Outlet } from "@tanstack/react-router";
import { orpc } from "@/utils/orpc";

export const Route = createFileRoute("/_authenticated/project/$projectId")({
  component: () => <Outlet />,
  loader: ({ context: { queryClient }, params: { projectId } }) =>
    queryClient.ensureQueryData(orpc.project.getOne.queryOptions({ input: { id: projectId } })),
});
```

Child routes read `Route.useParams()` for the parent segment and render the feature component:

```tsx
// routes/_authenticated/project.$projectId/index.tsx
import { createFileRoute } from "@tanstack/react-router";
import { ProjectOverview } from "@/features/projects";

export const Route = createFileRoute("/_authenticated/project/$projectId/")({
  component: () => {
    const { projectId } = Route.useParams();
    return <ProjectOverview projectId={projectId} />;
  },
});
```

#### 9.8 Feature-based structure

Every feature lives in `src/features/<feature>/`:

```
src/features/projects/
  components/
    project-overview.tsx
    project-create-dialog.tsx
    project-row.tsx
  hooks/
    use-projects.ts
    use-project.ts
    use-project-mutations.ts
  lib/
    project-form.ts        # react-hook-form helpers, Zod resolver config
  index.ts                  # barrel — the ONLY public entry
```

Rules:
- **Features never reach into each other's internals.** Cross-feature imports go through the barrel: `import { ProjectOverview } from "@/features/projects"`.
- **Shared app-wide code** lives in `src/components`, `src/lib`, `src/hooks`, `src/utils`.
- **Routes are thin**: read params, call `queryClient.ensureQueryData` in a loader, render a feature component. No data fetching logic in routes beyond the loader.

#### 9.9 Hooks — the preferred way to consume shared data

**App-wide entity hooks** live in `src/hooks/` and are the single way components consume server data. They hide the ORPC call, resolve route params, and spread the TanStack Query result so components get a stable API:

```ts
// src/hooks/use-project.ts
import type { ProjectId } from "@{{SCOPE_NAME}}/domain";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useParams } from "@tanstack/react-router";
import { orpc } from "@/utils/orpc";

export function useOptionalProjectId(): ProjectId | undefined {
  const { projectId } = useParams({ strict: false });
  return projectId as ProjectId | undefined;
}

export function useResolvedProjectId(projectId?: ProjectId | string): ProjectId {
  const routeProjectId = useOptionalProjectId();
  const resolved = (projectId ?? routeProjectId) as ProjectId | undefined;
  if (!resolved) throw new Error("A projectId is required");
  return resolved;
}

export function useProject(projectId?: ProjectId | string) {
  const resolvedProjectId = useResolvedProjectId(projectId);
  const query = useSuspenseQuery(
    orpc.project.getOne.queryOptions({ input: { id: resolvedProjectId } }),
  );
  return { projectId: resolvedProjectId, ...query };
}
```

**Feature-scoped hooks** (e.g. `use-projects.ts` for the list, `use-project-mutations.ts` for mutations) live in `src/features/<feature>/hooks/` and follow the same shape:

```ts
// src/features/projects/hooks/use-projects.ts
import { useQuery } from "@tanstack/react-query";
import { orpc } from "@/utils/orpc";

export function useProjects() {
  return useQuery(orpc.project.getAll.queryOptions());
}
```

**Mutation hooks** wrap `orpc.<feature>.<procedure>.mutationOptions(...)`, invalidate the right cache keys via `queryClient.invalidateQueries({ queryKey: orpc.<feature>.getAll.key({ input }) })`, and toast on success/error:

```ts
// src/features/projects/hooks/use-project-mutations.ts
import { useMutation } from "@tanstack/react-query";
import { toast } from "@/components/ui/toast";
import { queryClient, orpc } from "@/utils/orpc";

export function useDeleteProject(projectId: string) {
  return useMutation(
    orpc.project.delete.mutationOptions({
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: orpc.project.getAll.key() });
        toast.success("Project deleted");
      },
      onError: (error) => toast.error(error.message),
    }),
  );
}
```

Patterns to follow for every hook:
1. **Resolve route params first** (`useParams({ strict: false })` + a `useResolvedXxx` helper) so components can omit the id when it's in the URL.
2. **Return the full query result** (`...query`) so components can read `data`, `isPending`, `error`, `refetch`, etc.
3. **`useSuspenseQuery` for detail pages** (paired with a route `loader` that calls `queryClient.ensureQueryData`); `useQuery` for list pages where an empty/loading state is fine.
4. **Mutations invalidate**, they don't refetch-and-store. Use `orpc.<feature>.getAll.key({ input })` to target the exact cache key.
5. **Toast on mutation success/error** so the user always knows the outcome.

#### 9.10 Component patterns

- **List component**: `useProjects()` hook → render a `Table` (shadcn) or empty state. "New" button opens a `<Dialog>` with a `react-hook-form` form. Row actions use a `<DropdownMenu>` and a confirmation `<Dialog>` for destructive ops.
- **Detail component**: `useProject(projectId)` (suspense) → render fields. Edit form uses `react-hook-form` with `@hookform/resolvers/zod` resolving the domain Zod schema; on submit call the mutation hook.
- **Form component**: `react-hook-form` + Zod resolver. Reuse `@{{SCOPE_NAME}}/domain` schemas for validation when the contract input matches. Submit calls a mutation hook (e.g. `useCreateProject().mutate({ name })`).
- **Error states**: TanStack Query `isError`/`error` per component. Wrap feature roots in an Error Boundary for render-time crashes.

#### 9.11 Forms

- Use `react-hook-form` + `@hookform/resolvers/zod`.
- Reuse `@{{SCOPE_NAME}}/domain` Zod schemas for client validation when the contract input is the same shape.
- On submit, call a mutation hook and let it handle invalidation + toasts.

```tsx
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useCreateProject } from "@/features/projects/hooks/use-project-mutations";

const schema = z.object({ name: z.string().min(1).max(100) });
type Values = z.infer<typeof schema>;

export function CreateProjectDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const createProject = useCreateProject();
  const form = useForm<Values>({ resolver: zodResolver(schema) });

  return (
    <form onSubmit={form.handleSubmit((values) => createProject.mutate(values))}>
      {/* shadcn Input/Button ... */}
    </form>
  );
}
```

#### 9.12 UI

- Prefer `shadcn/ui` primitives in `src/components/ui`. Add custom components only when no shadcn primitive fits.
- Tailwind v4 with `@tailwindcss/vite` (no `tailwind.config.js` unless required).
- `lucide-react` for icons.
- `sonner`/toast for notifications (mutation success/error).

### 10. End-to-end Type Safety Chain

This is the most important property of the architecture. Verify each link:

1. `packages/domain` defines branded IDs and shared Zod schemas.
2. `packages/db` types columns with `.$type<IdType>()` using IDs from `domain`, and defines relations.
3. `packages/api` imports IDs and schemas from `domain` to build contract input/output, and declares per-procedure `.errors(...)`.
4. `apps/server` implements each contract with `protectedProcedure.<contractPath>.handler(...)`, narrows `user.id` to `UserId`, authorizes with `assertOwned`, and queries via `db`.
5. `apps/server` exports `AppRouterClient` (the type of the assembled router).
6. `apps/web` imports `AppRouterClient` from `@{{SCOPE_NAME}}/server/orpc` and uses it to type the ORPC client and TanStack Query utils.
7. `apps/web` features call `orpc.project.create.call({ name: "..." })` — fully typed input, output, and error union, end to end. No manual types, no duplicated schemas.

### 11. Conventions

- TypeScript strict, `noUncheckedIndexedAccess`, `noUnusedLocals`, `noUnusedParameters`, `verbatimModuleSyntax`. Prefer `interface` for extendable objects, `type` for unions/intersections.
- File names `kebab-case`; variables/functions `camelCase`; components `PascalCase`; constants `UPPER_SNAKE_CASE` or `camelCase` per context.
- Avoid `any`. When Drizzle's JSON column inference forces a cast, keep the cast local and add a comment.
- Backend errors: throw ORPC contract errors (`throw errors.NOT_FOUND()`), not HTTP responses.
- Frontend errors: Error Boundaries + TanStack Query `isError`/`error` states.
- **Never run Drizzle migration commands from an agent session.** Edit schema files and hand `db:generate` / `db:push` to the user.

### 12. Deliverables

1. Working `bun install` + `turbo build` + `turbo check-types` from a fresh clone (after the user fills in `.env`).
2. A `/login` + `/signup` flow wired to Better Auth (email/password).
3. One authenticated entity CRUD example (e.g. `project`) spanning the full chain: domain schema → db table → api contract → server handler → web feature with TanStack Query + TanStack Router route.
4. An `AGENTS.md` documenting the layering so future agents don't break it.
5. A `PRODUCT.md` describing scope.

When you're done, list every command the user needs to run themselves (especially `db:generate` / `db:push`), and do not run them.
