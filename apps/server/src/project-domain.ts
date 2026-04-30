import { randomBytes } from "node:crypto";
import { resolve4, resolveTxt } from "node:dns/promises";
import { and, eq } from "drizzle-orm";
import type { Context as HonoContext } from "hono";

import { db } from "@sme-suite/db";
import { project, projectDomain, type ProjectDomainStatus } from "@sme-suite/db/schema/project";
import type { ProjectId, UserId } from "@sme-suite/domain";
import {
  buildDnsChallengeName,
  normalizeCustomHostname,
} from "@sme-suite/domain/custom-domain";
import { env } from "@sme-suite/env/server";

import { assertOwnedProject, protectedProcedure } from "./auth";

type DnsRecordType = "TXT" | "A";
type DomainCheckStatus = "valid" | "missing" | "error";

interface DnsInstruction {
  type: DnsRecordType;
  name: string;
  value: string;
  purpose: string;
  required: boolean;
}

interface DnsConfig {
  ipv4: string[];
}

interface DomainCheck {
  kind: "txt" | "target";
  status: DomainCheckStatus;
  message: string;
  expected: string[];
  actual: string[];
}

interface RateBucket {
  count: number;
  resetAt: number;
}

const rateBuckets = new Map<string, RateBucket>();
const DNS_MISSING_ERROR_CODES = new Set(["ENODATA", "ENOTFOUND", "ENODOMAIN"]);

function logDomainEvent(event: string, fields: Record<string, unknown>) {
  console.info("[project-domain]", event, fields);
}

function splitCsv(value: string): string[] {
  return value
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
}

function getDnsConfig(): DnsConfig {
  return {
    ipv4: splitCsv(env.CUSTOM_DOMAIN_IPV4S),
  };
}

function getReservedBaseDomains(): string[] {
  return [env.PUBLIC_DOMAIN];
}

function buildInstructions(domain: typeof projectDomain.$inferSelect | null): DnsInstruction[] {
  if (!domain) return [];

  const dnsConfig = getDnsConfig();
  const instructions: DnsInstruction[] = [
    {
      type: "TXT",
      name: buildDnsChallengeName(domain.hostname),
      value: domain.verificationToken,
      purpose: "Verify domain ownership",
      required: true,
    },
  ];

  for (const value of dnsConfig.ipv4) {
    instructions.push({
      type: "A",
      name: domain.hostname,
      value,
      purpose: "Point the root domain to SME Suite",
      required: true,
    });
  }

  return instructions;
}

function buildDomainResponse(domain: typeof projectDomain.$inferSelect | null) {
  return {
    domain,
    instructions: buildInstructions(domain),
    dnsConfig: getDnsConfig(),
  };
}

function generateVerificationToken(): string {
  return `sme_${randomBytes(24).toString("hex")}`;
}

function consumeRateLimit(key: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now();
  const existing = rateBuckets.get(key);

  if (!existing || existing.resetAt <= now) {
    rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }

  if (existing.count >= maxRequests) return false;
  existing.count += 1;

  if (rateBuckets.size > 10_000) {
    for (const [bucketKey, bucket] of rateBuckets) {
      if (bucket.resetAt <= now) rateBuckets.delete(bucketKey);
    }
  }

  return true;
}

function isDnsMissingError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    typeof (error as { code?: unknown }).code === "string" &&
    DNS_MISSING_ERROR_CODES.has((error as { code: string }).code)
  );
}

async function resolveDns<T>(resolver: () => Promise<T[]>): Promise<{ records: T[]; error: string | null }> {
  try {
    return { records: await resolver(), error: null };
  } catch (error) {
    if (isDnsMissingError(error)) return { records: [], error: null };
    const message = error instanceof Error ? error.message : "DNS lookup failed";
    return { records: [], error: message };
  }
}

async function verifyTxtRecord(domain: typeof projectDomain.$inferSelect): Promise<DomainCheck> {
  const name = buildDnsChallengeName(domain.hostname);
  const { records, error } = await resolveDns(() => resolveTxt(name));
  const flattened = records.map((record) => record.join(""));
  const valid = flattened.includes(domain.verificationToken);

  if (error) {
    return {
      kind: "txt",
      status: "error",
      message: "TXT verification lookup failed.",
      expected: [domain.verificationToken],
      actual: flattened,
    };
  }

  return {
    kind: "txt",
    status: valid ? "valid" : "missing",
    message: valid ? "Ownership TXT record found." : "Waiting for the ownership TXT record.",
    expected: [domain.verificationToken],
    actual: flattened,
  };
}

async function verifyApexTarget(domain: typeof projectDomain.$inferSelect): Promise<DomainCheck> {
  const dnsConfig = getDnsConfig();
  const expected = dnsConfig.ipv4;

  if (expected.length === 0) {
    return {
      kind: "target",
      status: "error",
      message: "Origin IP records are not configured on the server.",
      expected: [],
      actual: [],
    };
  }

  const aRecords = await resolveDns(() => resolve4(domain.hostname));
  const actual = aRecords.records;
  const missingExpected = expected.filter((value) => !actual.includes(value));

  if (aRecords.error) {
    return {
      kind: "target",
      status: "error",
      message: "A record lookup failed.",
      expected,
      actual,
    };
  }

  return {
    kind: "target",
    status: missingExpected.length === 0 ? "valid" : "missing",
    message: missingExpected.length === 0 ? "A records are correct." : "Waiting for A records.",
    expected,
    actual,
  };
}

async function verifyDomainDns(domain: typeof projectDomain.$inferSelect): Promise<DomainCheck[]> {
  const txtCheck = await verifyTxtRecord(domain);
  const targetCheck = await verifyApexTarget(domain);

  return [txtCheck, targetCheck];
}

async function getOwnedProjectDomain(projectId: ProjectId, userId: UserId, notFound: () => unknown) {
  await assertOwnedProject(projectId, userId, notFound);

  return await db.query.projectDomain.findFirst({
    where: eq(projectDomain.projectId, projectId),
  });
}

export const getProjectDomain = protectedProcedure.project.getDomain
  .handler(async ({ input, context, errors }) => {
    await assertOwnedProject(input.projectId, context.session.user.id, errors.NOT_FOUND);

    const domain = await db.query.projectDomain.findFirst({
      where: eq(projectDomain.projectId, input.projectId),
    });

    return buildDomainResponse(domain ?? null);
  });

export const upsertProjectDomain = protectedProcedure.project.upsertDomain
  .handler(async ({ input, context, errors }) => {
    if (!consumeRateLimit(`domain:upsert:${context.session.user.id}`, 5, 60_000)) {
      throw errors.RATE_LIMITED();
    }

    await assertOwnedProject(input.projectId, context.session.user.id, errors.NOT_FOUND);

    const normalized = normalizeCustomHostname(input.hostname, {
      reservedBaseDomains: getReservedBaseDomains(),
    });

    if (!normalized.ok) {
      logDomainEvent("upsert_denied", {
        projectId: input.projectId,
        reason: normalized.error,
      });
      throw errors.BAD_REQUEST();
    }

    const existingForHostname = await db.query.projectDomain.findFirst({
      where: eq(projectDomain.hostname, normalized.hostname),
    });

    if (existingForHostname && existingForHostname.projectId !== input.projectId) {
      logDomainEvent("upsert_conflict", {
        projectId: input.projectId,
        hostname: normalized.hostname,
        ownerProjectId: existingForHostname.projectId,
      });
      throw errors.CONFLICT();
    }

    const existingForProject = await db.query.projectDomain.findFirst({
      where: eq(projectDomain.projectId, input.projectId),
    });

    const now = new Date();
    const values = {
      hostname: normalized.hostname,
      kind: normalized.kind,
      status: "pending_dns" as ProjectDomainStatus,
      verificationToken: generateVerificationToken(),
      verifiedAt: null,
      lastCheckedAt: null,
      updatedAt: now,
    };

    const [savedDomain] = existingForProject
      ? await db
        .update(projectDomain)
        .set(values)
        .where(eq(projectDomain.id, existingForProject.id))
        .returning()
      : await db
        .insert(projectDomain)
        .values({
          projectId: input.projectId,
          ...values,
          createdAt: now,
        })
        .returning();

    if (!savedDomain) throw errors.BAD_REQUEST();

    logDomainEvent(existingForProject ? "replaced" : "created", {
      projectId: input.projectId,
      hostname: savedDomain.hostname,
      previousHostname: existingForProject?.hostname,
    });

    return buildDomainResponse(savedDomain);
  });

export const checkProjectDomain = protectedProcedure.project.checkDomain
  .handler(async ({ input, context, errors }) => {
    if (!consumeRateLimit(`domain:check:${context.session.user.id}`, 12, 60_000)) {
      throw errors.RATE_LIMITED();
    }

    const domain = await getOwnedProjectDomain(input.projectId, context.session.user.id, errors.NOT_FOUND);
    if (!domain) throw errors.NOT_FOUND();

    const checkedAt = new Date();
    const checks = await verifyDomainDns(domain);
    const txtIsValid = checks.some((check) => check.kind === "txt" && check.status === "valid");
    const isActive = checks.every((check) => check.status === "valid");
    const hasError = checks.some((check) => check.status === "error");
    const nextStatus: ProjectDomainStatus = isActive ? "active" : hasError ? "error" : "pending_dns";

    const [updatedDomain] = await db
      .update(projectDomain)
      .set({
        status: nextStatus,
        verifiedAt: txtIsValid ? domain.verifiedAt ?? checkedAt : null,
        lastCheckedAt: checkedAt,
        updatedAt: checkedAt,
      })
      .where(eq(projectDomain.id, domain.id))
      .returning();

    if (!updatedDomain) throw errors.NOT_FOUND();

    if (txtIsValid && !domain.verifiedAt) {
      logDomainEvent("verified", {
        projectId: input.projectId,
        hostname: domain.hostname,
      });
    }

    if (isActive && domain.status !== "active") {
      logDomainEvent("activated", {
        projectId: input.projectId,
        hostname: domain.hostname,
      });
    }

    if (!isActive && domain.status === "active") {
      logDomainEvent("deactivated", {
        projectId: input.projectId,
        hostname: domain.hostname,
        status: nextStatus,
      });
    }

    return {
      ...buildDomainResponse(updatedDomain),
      checks,
      checkedAt,
    };
  });

export const deleteProjectDomain = protectedProcedure.project.deleteDomain
  .handler(async ({ input, context, errors }) => {
    if (!consumeRateLimit(`domain:delete:${context.session.user.id}`, 5, 60_000)) {
      throw errors.RATE_LIMITED();
    }

    await assertOwnedProject(input.projectId, context.session.user.id, errors.NOT_FOUND);

    const [deletedDomain] = await db
      .delete(projectDomain)
      .where(eq(projectDomain.projectId, input.projectId))
      .returning();

    if (!deletedDomain) throw errors.NOT_FOUND();

    logDomainEvent("deleted", {
      projectId: input.projectId,
      hostname: deletedDomain.hostname,
    });

    return { success: true };
  });

export async function handleCaddyAsk(c: HonoContext) {
  const forwardedFor = c.req.header("x-forwarded-for")?.split(",")[0]?.trim();
  const remoteIp = c.req.header("cf-connecting-ip") ?? forwardedFor ?? "unknown";

  if (!consumeRateLimit(`caddy-ask:${remoteIp}`, 120, 60_000)) {
    logDomainEvent("ask_denied", {
      remoteIp,
      reason: "rate_limited",
    });
    return c.text("rate limited", 429);
  }

  const normalized = normalizeCustomHostname(c.req.query("domain"), {
    reservedBaseDomains: getReservedBaseDomains(),
  });

  if (!normalized.ok) {
    logDomainEvent("ask_denied", {
      remoteIp,
      reason: normalized.error,
    });
    return c.text("forbidden", 403);
  }

  const [allowedDomain] = await db
    .select({
      domainId: projectDomain.id,
      projectId: project.id,
    })
    .from(projectDomain)
    .innerJoin(project, eq(projectDomain.projectId, project.id))
    .where(and(
      eq(projectDomain.hostname, normalized.hostname),
      eq(projectDomain.status, "active"),
      eq(project.isPublished, true),
    ))
    .limit(1);

  if (!allowedDomain) {
    logDomainEvent("ask_denied", {
      remoteIp,
      hostname: normalized.hostname,
      reason: "not_active",
    });
    return c.text("forbidden", 403);
  }

  logDomainEvent("ask_allowed", {
    remoteIp,
    hostname: normalized.hostname,
    projectId: allowedDomain.projectId,
  });

  return c.text("ok");
}
