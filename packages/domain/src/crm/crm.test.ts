import { describe, expect, it } from "bun:test";
import { lifecycleAfterStageChange } from "./pipeline";
import { normalizeContactPoint } from "./contact-point";
import { ContactPointInputSchema } from "./contact-point";

describe("CRM domain", () => {
  it("normalizes email and phone contact points", () => {
    expect(normalizeContactPoint("email", " Jane@Example.COM ")).toBe("jane@example.com");
    expect(normalizeContactPoint("phone", " +49 (30) 123-45 ")).toBe("+493012345");
  });

  it("rejects invalid contact points", () => {
    expect(ContactPointInputSchema.safeParse({ kind: "email", value: "not-an-email" }).success).toBe(false);
    expect(ContactPointInputSchema.safeParse({ kind: "phone", value: "x" }).success).toBe(false);
  });

  it("converts leads when they reach a converted stage", () => {
    expect(lifecycleAfterStageChange("lead", "converted")).toBe("customer");
  });

  it("does not downgrade returning customers", () => {
    expect(lifecycleAfterStageChange("customer", "active")).toBe("customer");
    expect(lifecycleAfterStageChange("customer", "inactive")).toBe("customer");
  });

  it("reactivates inactive contacts as leads", () => {
    expect(lifecycleAfterStageChange("inactive", "active")).toBe("lead");
  });
});
