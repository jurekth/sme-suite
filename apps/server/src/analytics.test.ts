import { afterAll, beforeAll, beforeEach, describe, expect, mock, test } from "bun:test";
import type { ProjectId, UserId } from "@sme-suite/domain";

import { setupTestDatabase, resetTestDatabase, teardownTestDatabase } from "../test/db";
import { seedUser } from "../test/fixtures";
import { createTestClient } from "../test/orpc";

const trackedEvents: Array<{ countryCode?: string }> = [];
const trackEvent = mock(async (event: { countryCode?: string }) => {
    trackedEvents.push(event);
});
const getDashboardStats = mock(async () => ({
    total_sessions: "12",
    total_pageviews: "34",
    bounce_rate: "0.25",
    avg_duration: "45.5",
}));
const getTrafficData = mock(async () => [{
    date: "2026-05-05 00:00:00",
    visitors: "10",
    sessions: "14",
    bounce_rate: "0.5",
    avg_duration: "33",
}]);
const getHourlyActivity = mock(async () => [{ slot: "3", sessions: "9" }]);
const getSources = mock(async () => [{ name: "", value: "7" }]);
const getTopPages = mock(async () => [{ name: "", value: "11" }]);
const getDeviceStats = mock(async () => [{ name: "", value: "13" }]);
const getCountries = mock(async () => [{ name: "", value: "5" }]);
const getRealtimeVisitors = mock(async () => "2");

mock.module("@sme-suite/analytics", () => ({
    getCountries,
    getDashboardStats,
    getDeviceStats,
    getHourlyActivity,
    getRealtimeVisitors,
    getSources,
    getTopPages,
    getTrafficData,
    trackEvent,
}));

const ownerId = "analytics-owner" as UserId;

describe("analytics procedures", () => {
    beforeAll(async () => {
        await setupTestDatabase();
    });

    beforeEach(async () => {
        await resetTestDatabase();
        trackedEvents.length = 0;
        trackEvent.mockClear();
        getDashboardStats.mockClear();
    });

    afterAll(async () => {
        await teardownTestDatabase();
    });

    test("tracks events with Cloudflare country taking precedence over input", async () => {
        const projectId = "00000000-0000-4000-8000-000000000001" as ProjectId;
        const headers = new Headers({ "CF-IPCountry": "US" });
        const client = await createTestClient(undefined, { headers });

        await client.analytics.trackEvent({
            projectId,
            sessionId: "00000000-0000-4000-8000-000000000002",
            eventType: "pageview",
            eventName: "/",
            url: "https://www.example.com/",
            countryCode: "CA",
        });

        expect(trackedEvents[0]?.countryCode).toBe("US");
    });

    test("tracks events with input country and default fallback", async () => {
        const projectId = "00000000-0000-4000-8000-000000000003" as ProjectId;
        const client = await createTestClient();

        await client.analytics.trackEvent({
            projectId,
            sessionId: "00000000-0000-4000-8000-000000000004",
            eventType: "pageview",
            url: "https://www.example.com/from-input",
            countryCode: "CA",
        });
        await client.analytics.trackEvent({
            projectId,
            sessionId: "00000000-0000-4000-8000-000000000005",
            eventType: "pageview",
            url: "https://www.example.com/default",
        });

        expect(trackedEvents.map((event) => event.countryCode)).toEqual(["CA", "DE"]);
    });

    test("normalizes dashboard analytics values to numbers", async () => {
        await seedUser(ownerId);
        const client = await createTestClient(ownerId);
        const project = await client.project.create({ name: "Analytics Project" });

        if (!project) throw new Error("Expected project to be created");

        const dashboard = await client.analytics.getDashboardStats({
            projectId: project.id as ProjectId,
            from: "2026-05-01T00:00:00.000Z",
            to: "2026-05-05T00:00:00.000Z",
        });

        expect(dashboard.kpi).toEqual({
            visitors: 12,
            pageviews: 34,
            bounceRate: 0.25,
            avgDuration: 45.5,
            activeNow: 2,
        });
        expect(dashboard.traffic[0]).toEqual({
            date: "2026-05-05 00:00:00",
            visitors: 10,
            sessions: 14,
            bounceRate: 0.5,
            avgDuration: 33,
        });
        expect(dashboard.activity[0]).toEqual({ slot: 3, sessions: 9 });
        expect(dashboard.sources[0]).toEqual({ name: "Direct", value: 7 });
        expect(dashboard.pages[0]).toEqual({ name: "/", value: 11 });
        expect(dashboard.devices[0]).toEqual({ name: "Unknown", value: 13 });
        expect(dashboard.countries[0]).toEqual({ name: "Unknown", value: 5 });
    });
});
