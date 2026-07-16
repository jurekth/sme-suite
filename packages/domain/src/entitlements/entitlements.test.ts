import { describe, expect, it } from "bun:test";

import {
  getEntitlements,
  PLAN_ENTITLEMENTS,
  resolvePlanId,
} from "./index";

describe("resolvePlanId", () => {
  it("returns free when there is no subscription", () => {
    expect(resolvePlanId(null)).toBe("free");
    expect(resolvePlanId(undefined)).toBe("free");
    expect(resolvePlanId({})).toBe("free");
  });

  it("returns pro for an active pro subscription", () => {
    expect(resolvePlanId({ plan: "pro", status: "active" })).toBe("pro");
    expect(resolvePlanId({ plan: "pro_yearly", status: "trialing" })).toBe("pro");
  });

  it("returns free for inactive/canceled subscriptions", () => {
    expect(resolvePlanId({ plan: "pro", status: "canceled" })).toBe("free");
    expect(resolvePlanId({ plan: "pro", status: "past_due" })).toBe("free");
    expect(resolvePlanId({ plan: "pro", status: "incomplete" })).toBe("free");
  });

  it("returns free for unknown plan names", () => {
    expect(resolvePlanId({ plan: "starter", status: "active" })).toBe("free");
  });
});

describe("getEntitlements", () => {
  it("free is more restrictive than pro", () => {
    const free = getEntitlements("free");
    const pro = getEntitlements("pro");
    expect(free.maxMembers).toBeLessThan(pro.maxMembers);
    expect(free.customDomain).toBe(false);
    expect(pro.customDomain).toBe(true);
    expect(free.ai).toBe(false);
    expect(pro.ai).toBe(true);
  });

  it("matches the exported matrix", () => {
    expect(getEntitlements("free")).toEqual(PLAN_ENTITLEMENTS.free);
    expect(getEntitlements("pro")).toEqual(PLAN_ENTITLEMENTS.pro);
  });
});
