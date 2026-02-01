-- create database
CREATE DATABASE IF NOT EXISTS analytics;

-- create raw events table
CREATE TABLE IF NOT EXISTS analytics.events
(
    project_id UUID,
    event_type LowCardinality(String),
    url String,
    referrer String,
    user_agent String,
    ts DateTime64(3)
)
ENGINE = MergeTree
PARTITION BY toYYYYMM(ts)
ORDER BY (project_id, ts);

-- example materialized view: daily pageviews
CREATE MATERIALIZED VIEW IF NOT EXISTS analytics.pageviews_daily
ENGINE = SummingMergeTree
PARTITION BY toYYYYMM(day)
ORDER BY (project_id, day) AS
SELECT
    project_id,
    toDate(ts) AS day,
    count() AS views
FROM analytics.events
WHERE event_type = 'pageview'
GROUP BY project_id, day;
