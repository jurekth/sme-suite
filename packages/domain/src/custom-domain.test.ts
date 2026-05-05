import { describe, expect, test } from "bun:test";

import {
    buildDnsChallengeName,
    isHostnameUnderDomain,
    normalizeCustomHostname,
    normalizeDnsTarget,
    normalizeRequestHostname,
} from "./custom-domain";

describe("custom domain normalization", () => {
    test("normalizes valid www hostnames", () => {
        expect(normalizeCustomHostname(" WWW.Example.COM. ")).toMatchObject({
            ok: true,
            hostname: "www.example.com",
            kind: "www",
        });
    });

    test("rejects non-www custom domains", () => {
        expect(normalizeCustomHostname("example.com")).toMatchObject({
            ok: false,
            error: "Only www domains like www.yourdomain.com are supported.",
        });
    });

    test("rejects platform domains", () => {
        expect(normalizeCustomHostname("www.platform.example.com", {
            reservedBaseDomains: ["platform.example.com"],
        })).toMatchObject({
            ok: false,
            error: "Platform domains cannot be connected as custom domains.",
        });
    });

    test("normalizes request hosts with ports for inbound routing", () => {
        expect(normalizeRequestHostname("Project.Example.test:443")).toMatchObject({
            ok: true,
            hostname: "project.example.test",
        });
    });

    test("normalizes DNS helpers", () => {
        expect(normalizeDnsTarget(" Sites.Example.test. ")).toBe("sites.example.test");
        expect(buildDnsChallengeName("www.example.com")).toBe("_sme-challenge.www.example.com");
        expect(isHostnameUnderDomain("www.example.com", "example.com")).toBe(true);
        expect(isHostnameUnderDomain("example.net", "example.com")).toBe(false);
    });
});
