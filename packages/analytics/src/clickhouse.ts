import { createClient } from "@clickhouse/client";
import { env } from "@sme-suite/env/server"

export const clickhouse = createClient({
    host: env.CLICKHOUSE_HOST,
    database: "analytics",
    username: env.CLICKHOUSE_USER,
    password: env.CLICKHOUSE_PASSWORD,
    max_open_connections: 500, // Increased to support 8 parallel queries per dashboard load
    request_timeout: 30000,    // 30 seconds to prevent indefinite hanging
});

export interface AnalyticsEvent {
    projectId: string;
    sessionId: string;
    eventType: string; // 'pageview', 'click', etc.
    eventName?: string; // '/home', 'signup', etc.
    url: string;
    referrer?: string;
    userAgent?: string;
    countryCode?: string;
    deviceType?: string;
    browser?: string;
    os?: string;
}

export async function trackEvent(event: AnalyticsEvent) {
    const timestamp = formatDate(new Date());
    console.log(`Tracking event: ${event.eventType} at ${timestamp}`);

    await clickhouse.insert({
        table: 'events',
        values: [{
            project_id: event.projectId,
            session_id: event.sessionId,
            event_type: event.eventType,
            event_name: event.eventName || '',
            url: event.url,
            referrer: event.referrer || '',
            user_agent: event.userAgent || '',
            country_code: event.countryCode || '',
            device_type: event.deviceType || 'desktop', // Default to desktop if missing, or handle in caller
            browser: event.browser || '',
            os: event.os || '',
            ts: timestamp,
        }],
        format: 'JSONEachRow'
    })
}

function formatDate(date: Date): string {
    return date.toISOString().slice(0, 23).replace('T', ' ');
}

export async function getDashboardStats(projectId: string, from: Date, to: Date) {
    // Note: using dateDiff because direct subtraction of DateTime64 is not allowed in newer ClickHouse versions
    const resultSet = await clickhouse.query({
        query: `
            SELECT
                count() as total_sessions,
                sum(views) as total_pageviews,
                countIf(views = 1) / count() as bounce_rate,
                avg(duration) as avg_duration
            FROM (
                SELECT
                    session_id,
                    countIf(event_type = 'pageview') as views,
                    dateDiff('second', min(ts), max(ts)) as duration
                FROM analytics.events
                WHERE project_id = {projectId:UUID} AND ts BETWEEN {from:DateTime64} AND {to:DateTime64}
                GROUP BY session_id
            )
        `,
        query_params: { projectId, from: formatDate(from), to: formatDate(to) },
        format: "JSON"
    });
    const result = await resultSet.json<{ total_sessions: number, total_pageviews: number, bounce_rate: number, avg_duration: number }>();
    return result.data[0];
}

export async function getTrafficData(projectId: string, from: Date, to: Date) {
    const resultSet = await clickhouse.query({
        query: `
            SELECT
                formatDateTime(toStartOfInterval(min_ts, INTERVAL 6 HOUR), '%Y-%m-%d %H:00:00') as date,
                count() as visitors,
                sum(views) as sessions,
                countIf(views = 1) / count() as bounce_rate,
                avg(duration) as avg_duration
            FROM (
                SELECT
                    session_id,
                    min(ts) as min_ts,
                    countIf(event_type = 'pageview') as views,
                    dateDiff('second', min(ts), max(ts)) as duration
                FROM analytics.events
                WHERE project_id = {projectId:UUID} AND ts BETWEEN {from:DateTime64} AND {to:DateTime64}
                GROUP BY session_id
            )
            GROUP BY toStartOfInterval(min_ts, INTERVAL 6 HOUR)
            ORDER BY toStartOfInterval(min_ts, INTERVAL 6 HOUR)
        `,
        query_params: { projectId, from: formatDate(from), to: formatDate(to) },
        format: "JSON"
    });
    return (await resultSet.json<{ date: string, visitors: number, sessions: number, bounce_rate: number, avg_duration: number }>()).data;
}

export async function getHourlyActivity(projectId: string, from: Date, to: Date) {
    const resultSet = await clickhouse.query({
        query: `
            SELECT
                toUnixTimestamp(toStartOfFifteenMinutes(ts)) % 86400 / 900 as slot,
                uniq(session_id) as sessions
            FROM analytics.events
            WHERE project_id = {projectId:UUID} AND ts BETWEEN {from:DateTime64} AND {to:DateTime64}
            GROUP BY slot
            ORDER BY slot
        `,
        query_params: { projectId, from: formatDate(from), to: formatDate(to) },
        format: "JSON"
    });
    return (await resultSet.json<{ slot: number, sessions: number }>()).data;
}

export async function getSources(projectId: string, from: Date, to: Date) {
    const resultSet = await clickhouse.query({
        query: `
            SELECT
                domain(referrer) as name,
                count() as value
            FROM analytics.events
            WHERE project_id = {projectId:UUID} AND ts BETWEEN {from:DateTime64} AND {to:DateTime64} AND referrer != ''
            GROUP BY name
            ORDER BY value DESC
            LIMIT 10
        `,
        query_params: { projectId, from: formatDate(from), to: formatDate(to) },
        format: "JSON"
    });
    return (await resultSet.json<{ name: string, value: number }>()).data;
}

export async function getDeviceStats(projectId: string, from: Date, to: Date) {
    const resultSet = await clickhouse.query({
        query: `
            SELECT
                device_type as name,
                count() as value
            FROM analytics.events
            WHERE project_id = {projectId:UUID} AND ts BETWEEN {from:DateTime64} AND {to:DateTime64}
            GROUP BY name
            ORDER BY value DESC
        `,
        query_params: { projectId, from: formatDate(from), to: formatDate(to) },
        format: "JSON"
    });
    return (await resultSet.json<{ name: string, value: number }>()).data;
}

export async function getTopPages(projectId: string, from: Date, to: Date) {
    const resultSet = await clickhouse.query({
        query: `
            SELECT
                if(
                    match(path(url), '^/project/[^/]+/preview'),
                    replaceRegexpOne(path(url), '^/project/[^/]+/preview', ''),
                    path(url)
                ) as name,
                count() as value
            FROM analytics.events
            WHERE project_id = {projectId:UUID} AND ts BETWEEN {from:DateTime64} AND {to:DateTime64} AND event_type = 'pageview'
            GROUP BY name
            ORDER BY value DESC
            LIMIT 10
        `,
        query_params: { projectId, from: formatDate(from), to: formatDate(to) },
        format: "JSON"
    });
    return (await resultSet.json<{ name: string, value: number }>()).data;
}

export async function getCountries(projectId: string, from: Date, to: Date) {
    const resultSet = await clickhouse.query({
        query: `
            SELECT
                country_code as name,
                uniq(session_id) as value
            FROM analytics.events
            WHERE project_id = {projectId:UUID} AND ts BETWEEN {from:DateTime64} AND {to:DateTime64} AND country_code != ''
            GROUP BY name
            ORDER BY value DESC
            LIMIT 10
        `,
        query_params: { projectId, from: formatDate(from), to: formatDate(to) },
        format: "JSON"
    });
    return (await resultSet.json<{ name: string, value: number }>()).data;
}

export async function getRealtimeVisitors(projectId: string) {
    const resultSet = await clickhouse.query({
        query: `
            SELECT uniq(session_id) as active_now
            FROM analytics.events
            WHERE project_id = {projectId:UUID} AND ts >= now() - INTERVAL 5 MINUTE
        `,
        query_params: { projectId },
        format: "JSON"
    });
    const result = await resultSet.json<{ active_now: number }>();
    return result.data[0]?.active_now || 0;
}
