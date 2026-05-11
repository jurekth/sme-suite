export type DomainStatus = "pending_dns" | "active" | "error" | "disabled";
export type DomainCheckStatus = "valid" | "missing" | "error";
export type DomainCheckKind = "target" | "edge";

export interface DomainCheckState {
  checks: Array<{
    kind: DomainCheckKind;
    status: DomainCheckStatus;
    message: string;
    expected: string[];
    actual: string[];
  }>;
  checkedAt: Date | string;
}

export interface DnsInstruction {
  type: "CNAME";
  name: string;
  value: string;
  purpose: string;
  required: boolean;
}

export function getDomainCheck(
  checks: DomainCheckState | null,
  kind: DomainCheckKind,
) {
  return checks?.checks.find((check) => check.kind === kind) ?? null;
}

export function getCustomDomainStatus(
  domain: { status: DomainStatus } | null | undefined,
  checks: DomainCheckState | null,
) {
  if (!domain) {
    return { label: "Not connected", variant: "secondary" as const };
  }

  if (domain.status === "active") {
    return { label: "Active", variant: "default" as const };
  }

  if (domain.status === "error" || domain.status === "disabled") {
    return {
      label: domain.status === "disabled" ? "Disabled" : "Error",
      variant: "destructive" as const,
    };
  }

  const targetCheck = getDomainCheck(checks, "target");
  const edgeCheck = getDomainCheck(checks, "edge");

  if (!targetCheck || targetCheck.status !== "valid") {
    return { label: "Waiting for CNAME", variant: "secondary" as const };
  }

  if (!edgeCheck || edgeCheck.status !== "valid") {
    return { label: "Waiting for Cloudflare proxy", variant: "secondary" as const };
  }

  return { label: "Active", variant: "default" as const };
}

export function getCustomerSiteUrl(input: {
  activeCustomDomain?: string | null;
  publicDomain: string;
  subdomain?: string | null;
}) {
  if (input.activeCustomDomain) return `https://${input.activeCustomDomain}`;
  if (input.subdomain) return `https://${input.subdomain}.${input.publicDomain}`;
  return null;
}
