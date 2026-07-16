import { Queue } from "bullmq";

import { connection } from "./connection";

/**
 * Job payloads, keyed by queue name. Add a queue by extending this map; the
 * `enqueue`/`createWorker` helpers stay fully typed off of it.
 */
export interface JobMap {
  email: EmailJob;
  publish: PublishJob;
  domain: DomainJob;
}

export type QueueName = keyof JobMap;

/** Every queue name, in display order. Keep in sync with `JobMap`. */
export const QUEUE_NAMES = ["email", "publish", "domain"] as const satisfies QueueName[];

export type EmailJob =
  | { kind: "verify"; to: string; url: string; recipientName?: string }
  | { kind: "reset-password"; to: string; url: string; recipientName?: string }
  | { kind: "welcome"; to: string; recipientName?: string };

/** Placeholder — see `apps/server/src/project.ts` `publishProject` (future migration). */
export interface PublishJob {
  projectId: string;
  publish: boolean;
}

/** Placeholder — see `apps/server/src/project-domain.ts` `checkProjectDomain` (future migration). */
export interface DomainJob {
  projectId: string;
  domainId: string;
}

const queues = new Map<QueueName, Queue>();

/** Lazily create (and cache) the BullMQ Queue for a given name. */
export function getQueue<Name extends QueueName>(name: Name): Queue<JobMap[Name]> {
  let queue = queues.get(name);
  if (!queue) {
    queue = new Queue(name, { connection });
    queues.set(name, queue);
  }
  return queue as Queue<JobMap[Name]>;
}

/** Instantiate (and cache) every queue — used by the Bull Board dashboard. */
export function getAllQueues(): Queue[] {
  return QUEUE_NAMES.map((name) => getQueue(name) as Queue);
}
