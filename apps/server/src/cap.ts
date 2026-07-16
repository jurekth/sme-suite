import { generateChallenge, validateChallenge } from "capjs-core";
import { createHash } from "node:crypto";
import { connection } from "@sme-suite/queue";
import { env } from "@sme-suite/env/server";

const CAP_SCOPE = "analytics-track";
const NONCE_PREFIX = "cap-nonce:";
const REDEEM_PREFIX = "cap-redeem:";

function getSecret(): string {
  const secret = env.CAP_SECRET;
  if (!secret) {
    throw new Error(
      "CAP_SECRET is not set; analytics challenge validation is disabled.",
    );
  }
  return secret;
}

export function isCapEnabled(): boolean {
  return Boolean(env.CAP_SECRET);
}

export async function createAnalyticsChallenge() {
  return generateChallenge(getSecret(), {
    scope: CAP_SCOPE,
    instrumentation: {
      blockAutomatedBrowsers: true,
    },
  });
}

async function consumeNonce(
  signatureHex: string,
  ttlMs: number,
): Promise<boolean> {
  const key = `${NONCE_PREFIX}${signatureHex}`;
  const ttlSec = Math.ceil(ttlMs / 1000);
  const result = await connection.set(key, "1", "EX", ttlSec, "NX");
  return result === "OK";
}

export async function validateAnalyticsChallenge(body: {
  token?: unknown;
  solutions?: unknown;
  instr?: unknown;
}) {
  const result = await validateChallenge(getSecret(), body as never, {
    scope: CAP_SCOPE,
    consumeNonce,
  });

  if (result.success && result.tokenKey) {
    const ttlMs = Math.max(1, result.expires - Date.now());
    const ttlSec = Math.ceil(ttlMs / 1000);
    await connection.set(
      `${REDEEM_PREFIX}${result.tokenKey}`,
      String(result.expires),
      "EX",
      ttlSec,
    );
  }

  return result;
}

/**
 * Verifies a Cap redeem token (returned to the client by `/cap/redeem`) was
 * minted by us and is still valid. Single-use: the stored token is deleted
 * regardless of outcome so a captured token cannot be replayed.
 */
export async function consumeAnalyticsCapToken(
  capToken: string,
): Promise<boolean> {
  const [id, verToken] = capToken.split(":");
  if (!id || !verToken) return false;

  const tokenKey = `${id}:${createHash("sha256").update(verToken).digest("hex")}`;
  const key = `${REDEEM_PREFIX}${tokenKey}`;
  const storedExpires = await connection.get(key);
  // Single-use: delete before checking validity so concurrent replays fail.
  await connection.del(key);
  if (!storedExpires) return false;
  const expires = Number(storedExpires);
  if (!Number.isFinite(expires) || expires < Date.now()) return false;
  return true;
}