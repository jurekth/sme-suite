import { Redis } from "ioredis";

import { env } from "@sme-suite/env/server";

/**
 * Shared Redis connection for all BullMQ queues and workers.
 *
 * `maxRetriesPerRequest: null` is required by BullMQ workers (blocking
 * commands must not be aborted), and `lazyConnect` defers the TCP connect
 * until the first command so importing this module has no side effects.
 */
export const connection = new Redis(env.REDIS_URL, {
  maxRetriesPerRequest: null,
  lazyConnect: true,
});

connection.on("error", (error) => {
  console.error("[queue] redis connection error", error);
});
