import { createBullBoard } from "@bull-board/api";
import { BullMQAdapter } from "@bull-board/api/bullMQAdapter";
import { HonoAdapter } from "@bull-board/hono";
import type { Hono } from "hono";
import { basicAuth } from "hono/basic-auth";
import { serveStatic } from "hono/bun";

import { getAllQueues } from "@sme-suite/queue";
import { env } from "@sme-suite/env/server";

const BASE_PATH = "/admin/queues";

/**
 * Mount the Bull Board debug dashboard for inspecting BullMQ queues/jobs.
 *
 * Gated on `BULLBOARD_PASSWORD`: when it's unset the dashboard is not mounted,
 * so it's never reachable without credentials. When set, the whole thing sits
 * behind HTTP basic auth (`BULLBOARD_USER` / `BULLBOARD_PASSWORD`).
 */
export function mountBullBoard(app: Hono) {
  if (!env.BULLBOARD_PASSWORD) {
    console.warn("[bull-board] BULLBOARD_PASSWORD not set — dashboard disabled");
    return;
  }

  const serverAdapter = new HonoAdapter(serveStatic);
  serverAdapter.setBasePath(BASE_PATH);

  createBullBoard({
    queues: getAllQueues().map((queue) => new BullMQAdapter(queue)),
    serverAdapter,
  });

  const guard = basicAuth({
    username: env.BULLBOARD_USER,
    password: env.BULLBOARD_PASSWORD,
  });
  app.use(BASE_PATH, guard);
  app.use(`${BASE_PATH}/*`, guard);

  app.route(BASE_PATH, serverAdapter.registerPlugin());

  console.info(`[bull-board] mounted at ${BASE_PATH}`);
}
