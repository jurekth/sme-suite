interface WeightedSegment {
  name: string;
  weight: number;
}

interface MockTrafficBucket {
  date: string;
  visitors: number;
  sessions: number;
  bounceRate: number;
  avgDuration: number;
}

export interface MockAnalyticsDashboardData {
  kpi: {
    visitors: number;
    pageviews: number;
    bounceRate: number;
    avgDuration: number;
    activeNow: number;
  };
  traffic: MockTrafficBucket[];
  activity: Array<{ slot: number; sessions: number }>;
  sources: Array<{ name: string; value: number }>;
  pages: Array<{ name: string; value: number }>;
  devices: Array<{ name: string; value: number }>;
  countries: Array<{ name: string; value: number }>;
}

const sourceMix: WeightedSegment[] = [
  { name: "direct", weight: 0.2 },
  { name: "google", weight: 0.18 },
  { name: "chatgpt", weight: 0.13 },
  { name: "reddit", weight: 0.105 },
  { name: "bing", weight: 0.09 },
  { name: "youtube", weight: 0.074 },
  { name: "facebook", weight: 0.061 },
  { name: "linkedin", weight: 0.048 },
  { name: "instagram", weight: 0.037 },
  { name: "duckduckgo", weight: 0.029 },
  { name: "newsletter", weight: 0.021 },
  { name: "yelp", weight: 0.014 },
  { name: "nextdoor", weight: 0.009 },
  { name: "referral", weight: 0.006 },
];

const deviceMix: WeightedSegment[] = [
  { name: "mobile", weight: 0.615 },
  { name: "desktop", weight: 0.323 },
  { name: "tablet", weight: 0.062 },
];

const pageMix: WeightedSegment[] = [
  { name: "/", weight: 0.39 },
  { name: "/pricing", weight: 0.16 },
  { name: "/services", weight: 0.13 },
  { name: "/booking", weight: 0.095 },
  { name: "/gallery", weight: 0.076 },
  { name: "/about", weight: 0.062 },
  { name: "/contact", weight: 0.052 },
  { name: "/blog/how-to-choose-a-local-service", weight: 0.035 },
];

const countryMix: WeightedSegment[] = [
  { name: "US", weight: 0.58 },
  { name: "GB", weight: 0.14 },
  { name: "CA", weight: 0.105 },
  { name: "DE", weight: 0.066 },
  { name: "AU", weight: 0.044 },
  { name: "NL", weight: 0.027 },
  { name: "FR", weight: 0.021 },
  { name: "ES", weight: 0.017 },
];

const hourlyPattern = [0.48, 0.82, 1.33, 1.14];
const weekdayPattern = [0.72, 0.98, 1.06, 1.1, 1.12, 0.97, 0.84];

export function createMockAnalyticsData(
  from: Date,
  to: Date,
): MockAnalyticsDashboardData {
  const rawTraffic: Array<{
    date: Date;
    sessions: number;
    visitors: number;
    bounceRate: number;
    avgDuration: number;
  }> = [];
  let currentDate = floorToTrafficBucket(from, 6);
  const totalRangeMs = Math.max(to.getTime() - currentDate.getTime(), 1);
  let index = 0;

  while (currentDate <= to && index < 1500) {
    const progress = (currentDate.getTime() - from.getTime()) / totalRangeMs;
    const weekday = currentDate.getUTCDay();
    const bucketOfDay = Math.floor(currentDate.getUTCHours() / 6);
    const hourFactor = hourlyPattern[bucketOfDay] ?? 1;
    const weekdayFactor = weekdayPattern[weekday] ?? 1;
    const seasonality = getSeasonality(currentDate);
    const trend = 0.86 + progress * 0.31;
    const campaignLift =
      progress > 0.62 && progress < 0.74
        ? 1 + Math.sin((progress - 0.62) * Math.PI * 8.3) * 0.1
        : 1;
    const deterministicNoise =
      1 + Math.sin(index * 1.71) * 0.035 + Math.sin(index * 0.33) * 0.055;
    const sessions = Math.max(
      24,
      Math.round(
        1040 *
          hourFactor *
          weekdayFactor *
          seasonality *
          trend *
          campaignLift *
          deterministicNoise,
      ),
    );
    const visitorRatio = clamp(
      0.705 + Math.sin(index * 0.19) * 0.024 - (bucketOfDay === 0 ? 0.018 : 0),
      0.65,
      0.76,
    );
    const bounceRate = clamp(
      0.415 +
        (weekday === 0 || weekday === 6 ? 0.026 : -0.006) +
        (bucketOfDay === 2 ? -0.018 : 0.006) +
        Math.sin(index * 0.23) * 0.018,
      0.33,
      0.52,
    );
    const avgDuration = clamp(
      222 +
        (1 - bounceRate) * 58 +
        (bucketOfDay === 2 ? 18 : 0) +
        Math.sin(index * 0.17) * 15,
      150,
      360,
    );

    rawTraffic.push({
      date: new Date(currentDate),
      sessions,
      visitors: Math.round(sessions * visitorRatio),
      bounceRate,
      avgDuration,
    });

    currentDate = addTrafficBucket(currentDate, 6);
    index += 1;
  }

  const traffic = rawTraffic.map((point) => ({
    date: formatTrafficBucketKey(point.date),
    sessions: point.sessions,
    visitors: point.visitors,
    bounceRate: point.bounceRate,
    avgDuration: point.avgDuration,
  }));
  const visitors = sum(traffic.map((point) => point.visitors));
  const pageviews = sum(traffic.map((point) => point.sessions));

  return {
    kpi: {
      visitors,
      pageviews,
      bounceRate: average(traffic.map((point) => point.bounceRate)),
      avgDuration: average(traffic.map((point) => point.avgDuration)),
      activeNow: Math.max(3, Math.round((pageviews / Math.max(traffic.length, 1)) * 0.018)),
    },
    traffic,
    activity: getActivitySlots(pageviews),
    sources: allocateByWeight(pageviews, sourceMix),
    pages: allocateByWeight(Math.round(pageviews * 1.34), pageMix),
    devices: allocateByWeight(pageviews, deviceMix),
    countries: allocateByWeight(visitors, countryMix),
  };
}

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

function allocateByWeight(total: number, segments: WeightedSegment[]) {
  const weightTotal = sum(segments.map((segment) => segment.weight));
  let assigned = 0;

  return segments.map((segment, index) => {
    const isLast = index === segments.length - 1;
    const value = isLast
      ? total - assigned
      : Math.round((total * segment.weight) / weightTotal);

    assigned += value;

    return {
      name: segment.name,
      value,
    };
  });
}

function getSeasonality(date: Date) {
  const dayOfYear = Math.floor(
    (date.getTime() - new Date(Date.UTC(date.getUTCFullYear(), 0, 0)).getTime()) /
      86400000,
  );

  return 1 + Math.sin((dayOfYear / 365) * Math.PI * 2 - 0.75) * 0.07;
}

function getActivitySlots(totalSessions: number) {
  const weights = Array.from({ length: 96 }, (_, slot) => {
    const hour = slot / 4;
    const morningPeak = Math.exp(-Math.pow((hour - 10.6) / 3.2, 2)) * 0.95;
    const eveningPeak = Math.exp(-Math.pow((hour - 18.8) / 3.8, 2)) * 0.75;
    const overnight = hour < 5 ? 0.12 : 0;
    return 0.12 + morningPeak + eveningPeak + overnight;
  });
  const weightTotal = sum(weights);

  return weights.map((weight, slot) => ({
    slot,
    sessions: Math.round((totalSessions * weight) / weightTotal),
  }));
}

function floorToTrafficBucket(date: Date, bucketHours: number) {
  if (bucketHours >= 24) {
    const bucketDays = bucketHours / 24;
    const bucket = new Date(date);
    bucket.setUTCHours(0, 0, 0, 0);
    const dayOfYear = Math.floor(
      (bucket.getTime() -
        new Date(Date.UTC(bucket.getUTCFullYear(), 0, 0)).getTime()) /
        86400000,
    );
    const alignedDay = Math.floor(dayOfYear / bucketDays) * bucketDays;
    bucket.setUTCMonth(0, alignedDay);
    return bucket;
  }

  const bucket = new Date(date);
  bucket.setUTCMinutes(0, 0, 0);
  bucket.setUTCHours(Math.floor(bucket.getUTCHours() / bucketHours) * bucketHours);
  return bucket;
}

function addTrafficBucket(date: Date, bucketHours: number) {
  const next = new Date(date);
  next.setUTCHours(next.getUTCHours() + bucketHours);
  return next;
}

function formatTrafficBucketKey(date: Date) {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  const hour = String(date.getUTCHours()).padStart(2, "0");
  return `${year}-${month}-${day} ${hour}:00:00`;
}

function sum(values: number[]) {
  return values.reduce((total, value) => total + value, 0);
}

function average(values: number[]) {
  return values.length === 0 ? 0 : sum(values) / values.length;
}
