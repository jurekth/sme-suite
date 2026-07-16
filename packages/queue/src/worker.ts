import { Worker, type Job, type WorkerOptions } from "bullmq";

import { connection } from "./connection";
import type { JobMap, QueueName } from "./queues";

export type JobProcessor<Name extends QueueName> = (
  job: Job<JobMap[Name]>,
) => Promise<void> | void;

/**
 * Create a BullMQ worker bound to the shared Redis connection, with
 * failure/error logging wired up. Returns the worker so the caller can manage
 * its lifecycle (e.g. graceful shutdown).
 */
export function createWorker<Name extends QueueName>(
  name: Name,
  processor: JobProcessor<Name>,
  options?: Omit<WorkerOptions, "connection">,
): Worker<JobMap[Name]> {
  const worker = new Worker<JobMap[Name]>(name, async (job) => processor(job), {
    connection,
    concurrency: 5,
    ...options,
  });

  worker.on("failed", (job, error) => {
    console.error(`[queue:${name}] job ${job?.id} failed`, {
      attemptsMade: job?.attemptsMade,
      error: error.message,
    });
  });

  worker.on("error", (error) => {
    console.error(`[queue:${name}] worker error`, error);
  });

  return worker;
}
