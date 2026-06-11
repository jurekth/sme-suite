import {
    createMockAnalyticsData,
    getCountries,
    getDashboardStats as chGetStats,
    getDeviceStats,
    getExperienceScore,
    getHourlyActivity,
    getRealtimeVisitors,
    getSources,
    getTopPages,
    getTrafficData,
    trackEvent as chTrackEvent,
} from "@sme-suite/analytics";
import { env } from "@sme-suite/env/server";

import { assertOwnedProject, protectedProcedure, publicProcedure } from "./auth";

export const trackEvent = publicProcedure.analytics.trackEvent.handler(async ({ input, context }) => {
        const cfCountry = (context.headers as Headers).get("CF-IPCountry") || "";
        const countryCode = cfCountry || input.countryCode || "DE";

        await chTrackEvent({
            projectId: input.projectId,
            sessionId: input.sessionId,
            eventType: input.eventType,
            eventName: input.eventName,
            url: input.url,
            referrer: input.referrer,
            userAgent: input.userAgent,
            deviceType: input.deviceType,
            countryCode,
            browser: input.browser,
            os: input.os,
        });

        return { success: true };
    });

export const getDashboardStats = protectedProcedure.analytics.getDashboardStats.handler(async ({ input, context, errors }) => {
        const ownedProject = await assertOwnedProject(
            input.projectId,
            context.session.user.id,
            () => errors.FORBIDDEN(),
        );

        const to = input.to ? new Date(input.to) : new Date();
        const from = input.from ? new Date(input.from) : new Date(to.getTime() - 30 * 24 * 60 * 60 * 1000);
        const projectId = ownedProject.id;

        if (env.USE_MOCK_DATA) {
            return createMockAnalyticsData(from, to);
        }

        const [kpiData, trafficData, activityData, sourcesData, pagesData, deviceData, countriesData, activeVisitors] = await Promise.all([
            chGetStats(projectId, from, to),
            getTrafficData(projectId, from, to),
            getHourlyActivity(projectId, from, to),
            getSources(projectId, from, to),
            getTopPages(projectId, from, to),
            getDeviceStats(projectId, from, to),
            getCountries(projectId, from, to),
            getRealtimeVisitors(projectId),
        ]);

        const bounceRate = Number(kpiData?.bounce_rate || 0);
        const avgDuration = Number(kpiData?.avg_duration || 0);

        return {
            kpi: {
                visitors: Number(kpiData?.total_sessions || 0),
                pageviews: Number(kpiData?.total_pageviews || 0),
                bounceRate,
                avgDuration,
                activeNow: Number(activeVisitors || 0),
                experienceScore: getExperienceScore({ bounceRate, avgDuration }),
            },
            traffic: trafficData.map((entry) => ({
                date: entry.date,
                visitors: Number(entry.visitors),
                sessions: Number(entry.sessions),
                bounceRate: Number(entry.bounce_rate || 0),
                avgDuration: Number(entry.avg_duration || 0),
            })),
            activity: activityData.map((entry) => ({
                slot: Number(entry.slot),
                sessions: Number(entry.sessions),
            })),
            sources: sourcesData.map((entry) => ({
                name: entry.name || "Direct",
                value: Number(entry.value),
            })),
            pages: pagesData.map((entry) => ({
                name: entry.name || "/",
                value: Number(entry.value),
            })),
            devices: deviceData.map((entry) => ({
                name: entry.name || "Unknown",
                value: Number(entry.value),
            })),
            countries: countriesData.map((entry) => ({
                name: entry.name || "Unknown",
                value: Number(entry.value),
            })),
        };
    });

export const analyticsRouter = {
    trackEvent,
    getDashboardStats,
};
