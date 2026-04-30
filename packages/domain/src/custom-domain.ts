export type ProjectDomainKind = "apex";

export interface HostnameValidationSuccess {
  ok: true;
  hostname: string;
  kind: ProjectDomainKind;
}

export interface HostnameValidationFailure {
  ok: false;
  error: string;
}

export type HostnameValidationResult = HostnameValidationSuccess | HostnameValidationFailure;

interface NormalizeHostnameOptions {
  allowPort?: boolean;
  allowReserved?: boolean;
  allowSingleLabel?: boolean;
  reservedBaseDomains?: string[];
}

const BLOCKED_TLDS = new Set([
  "example",
  "invalid",
  "localhost",
  "local",
  "internal",
  "test",
  "lan",
  "home",
]);

const BLOCKED_HOSTNAMES = new Set(["localhost"]);
const HOST_LABEL_REGEX = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;

function fail(error: string): HostnameValidationFailure {
  return { ok: false, error };
}

function stripPort(value: string, allowPort: boolean): string | null {
  if (!value.includes(":")) return value;
  if (!allowPort) return null;

  const lastColon = value.lastIndexOf(":");
  if (lastColon !== value.indexOf(":")) return null;

  const port = value.slice(lastColon + 1);
  if (!/^\d{1,5}$/.test(port)) return null;

  return value.slice(0, lastColon);
}

function toAsciiHostname(value: string): string | null {
  try {
    return new URL(`http://${value}`).hostname.toLowerCase();
  } catch {
    return null;
  }
}

function isIpv4(hostname: string): boolean {
  const parts = hostname.split(".");
  if (parts.length !== 4) return false;

  return parts.every((part) => {
    if (!/^\d+$/.test(part)) return false;
    const value = Number(part);
    return value >= 0 && value <= 255;
  });
}

function normalizeReservedBaseDomain(baseDomain: string): string | null {
  const normalized = normalizeHostname(baseDomain, {
    allowReserved: true,
    allowSingleLabel: true,
  });

  return normalized.ok ? normalized.hostname : null;
}

export function isHostnameUnderDomain(hostname: string, baseDomain: string): boolean {
  return hostname === baseDomain || hostname.endsWith(`.${baseDomain}`);
}

export function normalizeDnsTarget(value: string): string {
  return value.trim().replace(/\.$/, "").toLowerCase();
}

export function buildDnsChallengeName(hostname: string): string {
  return `_sme-challenge.${hostname}`;
}

export function classifyHostname(hostname: string): ProjectDomainKind {
  void hostname;
  return "apex";
}

export function normalizeHostname(
  input: string | null | undefined,
  options: NormalizeHostnameOptions = {},
): HostnameValidationResult {
  const raw = (input ?? "").trim();
  if (!raw) return fail("Enter a domain name.");
  if (raw.length > 253) return fail("Domain names must be 253 characters or fewer.");
  if (raw.includes("://")) return fail("Enter only the domain name, without a scheme.");
  if (/[/?#\\@]/.test(raw)) return fail("Enter only the domain name, without a path.");
  if (raw.includes("*")) return fail("Wildcard domains are not supported.");
  if (raw.includes(",")) return fail("Enter one domain name.");
  if (raw.startsWith("[") || raw.endsWith("]")) return fail("IP addresses are not supported.");

  const withoutTrailingDot = raw.replace(/\.$/, "");
  const withoutPort = stripPort(withoutTrailingDot, options.allowPort ?? false);
  if (!withoutPort) return fail("Enter only the domain name, without a port.");
  if (withoutPort.startsWith(".") || withoutPort.endsWith(".")) {
    return fail("Enter a valid domain name.");
  }

  const hostname = toAsciiHostname(withoutPort);
  if (!hostname) return fail("Enter a valid domain name.");
  if (hostname.includes(":") || isIpv4(hostname)) return fail("IP addresses are not supported.");

  const labels = hostname.split(".");
  if (!options.allowSingleLabel && labels.length < 2) {
    return fail("Enter a public domain name.");
  }

  for (const label of labels) {
    if (!HOST_LABEL_REGEX.test(label)) return fail("Enter a valid domain name.");
  }

  if (!options.allowReserved) {
    const tld = labels[labels.length - 1];
    if (!tld || BLOCKED_TLDS.has(tld) || /^\d+$/.test(tld)) {
      return fail("Reserved or internal domains are not supported.");
    }

    if (BLOCKED_HOSTNAMES.has(hostname) || labels.some((label) => label === "localhost")) {
      return fail("Localhost domains are not supported.");
    }
  }

  for (const baseDomain of options.reservedBaseDomains ?? []) {
    const normalizedBaseDomain = normalizeReservedBaseDomain(baseDomain);
    if (normalizedBaseDomain && isHostnameUnderDomain(hostname, normalizedBaseDomain)) {
      return fail("Platform domains cannot be connected as custom domains.");
    }
  }

  return {
    ok: true,
    hostname,
    kind: classifyHostname(hostname),
  };
}

export function normalizeCustomHostname(
  input: string | null | undefined,
  options: Pick<NormalizeHostnameOptions, "reservedBaseDomains"> = {},
): HostnameValidationResult {
  const normalized = normalizeHostname(input, {
    allowPort: false,
    allowReserved: false,
    allowSingleLabel: false,
    reservedBaseDomains: options.reservedBaseDomains,
  });

  if (!normalized.ok) return normalized;
  if (normalized.hostname.split(".").length !== 2) {
    return fail("Only root domains like yourdomain.com are supported.");
  }

  return normalized;
}

export function normalizeRequestHostname(input: string | null | undefined): HostnameValidationResult {
  return normalizeHostname(input, {
    allowPort: true,
    allowReserved: true,
    allowSingleLabel: true,
  });
}
