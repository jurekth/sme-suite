import { createWorker } from "@sme-suite/queue";
import { handleEmailJob } from "@sme-suite/email";

// Email: render React Email template + dispatch via Resend.
const emailWorker = createWorker("email", async (job) => {
  await handleEmailJob(job.data);
  console.info(`[worker] email job ${job.id} (${job.data.kind}) sent to ${job.data.to}`);
});

// Publish: enqueued by `publishProject` (apps/server/src/project.ts) whenever a
// project is published or unpublished. Publishing currently does no rendering or
// precomputation, so the only side effect needed is purging the edge cache.
const publishWorker = createWorker("publish", (job) => {
  const { projectId, publish } = job.data;
  console.info(`[worker] publish job ${job.id} project=${projectId} publish=${publish}`);
  // TODO: Call the Cloudflare cache purge API to purge this site's cache.
  // Use POST https://api.cloudflare.com/client/v4/zones/{zoneId}/purge_cache
  // with the project's host(s) (custom domain + the *.PUBLIC_DOMAIN subdomain),
  // either via `files: [...]` for specific URLs or `hosts: [...]` to purge by
  // hostname. Needs CLOUDFLARE_API_TOKEN + CLOUDFLARE_ZONE_ID in env. Look up
  // the project's domains from `projectDomain` (see apps/server/src/project-domain.ts).
});

// Domain: stub for the future migration of `checkProjectDomain`
// (apps/server/src/project-domain.ts) — a repeatable DNS-verification poll.
const domainWorker = createWorker("domain", (job) => {
  console.info(`[worker] domain job ${job.id}`, job.data);
  // TODO: run verifyDomainDns and persist status until valid.
});

console.info("[worker] started: email, publish, domain");

async function shutdown() {
  console.info("[worker] shutting down");
  await Promise.all([emailWorker.close(), publishWorker.close(), domainWorker.close()]);
  process.exit(0);
}

process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
