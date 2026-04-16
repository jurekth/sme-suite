import { protectedProcedure, publicProcedure } from "./auth"
import { 
    trackEvent as chTrackEvent, 
    getDashboardStats as chGetStats, 
    getTrafficData, 
    getHourlyActivity,
    getSources, 
    getTopPages,
    getDeviceStats, 
    getCountries,
    getRealtimeVisitors 
} from "@sme-suite/analytics"

export const trackEvent = publicProcedure.analytics.trackEvent
    .handler(async ({ input, context }) => {
        const cfCountry = (context.headers as Headers).get('CF-IPCountry') || '';
        const countryCode = cfCountry || input.countryCode || 'DE';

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
            os: input.os
        });
        return { success: true };
    })

export const getDashboardStats = protectedProcedure.analytics.getDashboardStats
    .handler(async ({ input }) => {
        const to = input.to ? new Date(input.to) : new Date();
        const from = input.from ? new Date(input.from) : new Date(to.getTime() - 30 * 24 * 60 * 60 * 1000); // 30 days ago
        const activityFrom = new Date(Math.max(from.getTime(), to.getTime() - 30 * 24 * 60 * 60 * 1000));

        const [kpiData, trafficData, activityData, sourcesData, pagesData, deviceData, countriesData, activeVisitors] = await Promise.all([
            chGetStats(input.projectId, from, to),
            getTrafficData(input.projectId, from, to),
            getHourlyActivity(input.projectId, activityFrom, to),
            getSources(input.projectId, from, to),
            getTopPages(input.projectId, from, to),
            getDeviceStats(input.projectId, from, to),
            getCountries(input.projectId, from, to),
            getRealtimeVisitors(input.projectId)
        ]);

        return {
            kpi: {
                visitors: Number(kpiData?.total_sessions || 0), // approximation
                pageviews: Number(kpiData?.total_pageviews || 0),
                bounceRate: Number(kpiData?.bounce_rate || 0),
                avgDuration: Number(kpiData?.avg_duration || 0),
                activeNow: Number(activeVisitors || 0)
            },
            traffic: trafficData.map(d => ({
                date: d.date,
                visitors: Number(d.visitors),
                sessions: Number(d.sessions)
            })),
            activity: activityData.map(d => ({
                slot: Number(d.slot),
                sessions: Number(d.sessions)
            })),
            sources: sourcesData.map(d => ({
                name: d.name || 'Direct',
                value: Number(d.value)
            })),
            pages: pagesData.map(d => ({
                name: d.name || '/',
                value: Number(d.value)
            })),
            devices: deviceData.map(d => ({
                name: d.name || 'Unknown',
                value: Number(d.value)
            })),
            countries: countriesData.map(d => ({
                name: d.name || 'Unknown',
                value: Number(d.value)
            }))
        };
    })
