import type { JobsOptions, Queue } from "bullmq";

import { getQueue, type JobMap, type QueueName } from "./queues";

const defaultJobOptions: JobsOptions = {
  attempts: 3,
  backoff: { type: "exponential", delay: 5_000 },
  removeOnComplete: { age: 24 * 3600, count: 1_000 },
  removeOnFail: { age: 7 * 24 * 3600 },
};

/**
 * Enqueue a job onto the named queue. The `data` type is inferred from the
 * queue name via `JobMap`, so callers get full payload type-safety.
 */
export async function enqueue<Name extends QueueName>(
  name: Name,
  data: JobMap[Name],
  options?: JobsOptions,
) {
  // Erase the data generic at the `add` boundary: bullmq derives its NameType
  // from the data type via a conditional that TS can't resolve through the
  // generic `JobMap[Name]` index. The public signature above keeps callers safe.
  const queue = getQueue(name) as Queue;
  return queue.add(name, data, { ...defaultJobOptions, ...options });
}
