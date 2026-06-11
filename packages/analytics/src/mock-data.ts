import { getExperienceScore } from "./scoring";

interface WeightedSegment {
  name: string;
  weight: number;
}

interface Campaign {
  name: string;
  peakDay: number;
  width: number;
  lift: number;
  engagementLift: number;
  bounceDelta: number;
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
    experienceScore: number;
  };
  traffic: MockTrafficBucket[];
  activity: Array<{ slot: number; sessions: number }>;
  sources: Array<{ name: string; value: number }>;
  pages: Array<{ name: string; value: number }>;
  devices: Array<{ name: string; value: number }>;
  countries: Array<{ name: string; value: number }>;
}

const sourceMix: WeightedSegment[] = [
  { name: "google", weight: 0.3 },
  { name: "direct", weight: 0.17 },
  { name: "linkedin", weight: 0.12 },
  { name: "chatgpt", weight: 0.09 },
  { name: "reddit", weight: 0.075 },
  { name: "newsletter", weight: 0.065 },
  { name: "youtube", weight: 0.05 },
  { name: "bing", weight: 0.045 },
  { name: "instagram", weight: 0.032 },
  { name: "facebook", weight: 0.026 },
  { name: "duckduckgo", weight: 0.018 },
  { name: "referral", weight: 0.014 },
  { name: "producthunt", weight: 0.01 },
  { name: "indiehackers", weight: 0.005 },
];

const deviceMix: WeightedSegment[] = [
  { name: "desktop", weight: 0.56 },
  { name: "mobile", weight: 0.37 },
  { name: "tablet", weight: 0.07 },
];

const pageMix: WeightedSegment[] = [
  { name: "/", weight: 0.29 },
  { name: "/features", weight: 0.17 },
  { name: "/pricing", weight: 0.145 },
  { name: "/demo", weight: 0.115 },
  { name: "/templates", weight: 0.085 },
  { name: "/blog/launching-a-small-business-website", weight: 0.062 },
  { name: "/customers", weight: 0.052 },
  { name: "/docs/getting-started", weight: 0.04 },
  { name: "/about", weight: 0.025 },
  { name: "/contact", weight: 0.016 },
];

const countryMix: WeightedSegment[] = [
  { name: "US", weight: 0.47 },
  { name: "GB", weight: 0.13 },
  { name: "CA", weight: 0.095 },
  { name: "DE", weight: 0.082 },
  { name: "AU", weight: 0.055 },
  { name: "IN", weight: 0.052 },
  { name: "NL", weight: 0.031 },
  { name: "FR", weight: 0.029 },
  { name: "ES", weight: 0.022 },
  { name: "SE", weight: 0.014 },
];

const campaigns: Campaign[] = [
  {
    name: "Founder community launch",
    peakDay: 108,
    width: 5.5,
    lift: 0.36,
    engagementLift: 0.08,
    bounceDelta: -0.012,
  },
  {
    name: "Paid search experiment",
    peakDay: 139,
    width: 7,
    lift: 0.24,
    engagementLift: -0.02,
    bounceDelta: 0.022,
  },
  {
    name: "Product update campaign",
    peakDay: 167,
    width: 6.5,
    lift: 0.47,
    engagementLift: 0.12,
    bounceDelta: -0.026,
  },
];

const bucketShare = [0.08, 0.24, 0.39, 0.29];
const weekdayPattern = [0.66, 1.07, 1.16, 1.18, 1.12, 0.96, 0.7];
const millisecondsPerDay = 24 * 60 * 60 * 1000;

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
  const launchDate = new Date(to);
  launchDate.setUTCDate(to.getUTCDate() - 182);

  let currentDate = floorToTrafficBucket(from, 6);
  let index = 0;

  while (currentDate <= to && index < 1500) {
    const daysSinceLaunch = daysBetween(launchDate, currentDate);
    const weekday = currentDate.getUTCDay();
    const bucketOfDay = Math.floor(currentDate.getUTCHours() / 6);
    const growth = getProductGrowth(daysSinceLaunch);
    const campaign = getCampaignEffect(daysSinceLaunch);
    const maturity = clamp(daysSinceLaunch / 182, 0, 1);
    const weeklyFactor = weekdayPattern[weekday] ?? 1;
    const dailyNoise = 0.88 + seededUnit(Math.floor(daysSinceLaunch) + 11) * 0.24;
    const bucketNoise = 0.91 + seededUnit(index + 101) * 0.18;
    const midMonthVariation = 1 + Math.sin(daysSinceLaunch * 0.37) * 0.045;
    const dailyVisitors =
      growth * weeklyFactor * (1 + campaign.lift) * dailyNoise * midMonthVariation;
    const visitors = Math.max(
      daysSinceLaunch < 0 ? 0 : 1,
      Math.round(dailyVisitors * (bucketShare[bucketOfDay] ?? 0.25) * bucketNoise),
    );
    const pagesPerVisitor = clamp(
      1.42 +
        maturity * 0.24 +
        campaign.engagementLift +
        (bucketOfDay === 2 ? 0.11 : 0) +
        (weekday === 0 || weekday === 6 ? -0.08 : 0) +
        (seededUnit(index + 211) - 0.5) * 0.12,
      1.22,
      2.18,
    );
    const bounceRate = clamp(
      0.56 -
        maturity * 0.095 +
        campaign.bounceDelta +
        (weekday === 0 || weekday === 6 ? 0.035 : 0) +
        (bucketOfDay === 0 ? 0.03 : 0) +
        (seededUnit(index + 307) - 0.5) * 0.05,
      0.39,
      0.64,
    );
    const avgDuration = clamp(
      82 +
        maturity * 44 +
        (1 - bounceRate) * 58 +
        campaign.engagementLift * 80 +
        (bucketOfDay === 2 ? 18 : 0) +
        (seededUnit(index + 409) - 0.5) * 28,
      58,
      230,
    );

    rawTraffic.push({
      date: new Date(currentDate),
      sessions: Math.max(visitors, Math.round(visitors * pagesPerVisitor)),
      visitors,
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
  const recentPageviews = sum(traffic.slice(-4).map((point) => point.sessions));
  const bounceRate = average(traffic.map((point) => point.bounceRate));
  const avgDuration = average(traffic.map((point) => point.avgDuration));

  return {
    kpi: {
      visitors,
      pageviews,
      bounceRate,
      avgDuration,
      activeNow: Math.max(2, Math.round(recentPageviews * 0.018)),
      experienceScore: getExperienceScore({ bounceRate, avgDuration }),
    },
    traffic,
    activity: getActivitySlots(pageviews),
    sources: allocateByWeight(pageviews, sourceMix),
    pages: allocateByWeight(Math.round(pageviews * 1.08), pageMix),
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

function seededUnit(seed: number) {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function daysBetween(start: Date, end: Date) {
  return (end.getTime() - start.getTime()) / millisecondsPerDay;
}

function getProductGrowth(daysSinceLaunch: number) {
  if (daysSinceLaunch < 0) return 0;

  const earlyAudience = 7 + Math.min(daysSinceLaunch, 90) * 0.42;
  const recentProgress = clamp((daysSinceLaunch - 90) / 92, 0, 1);
  const organicSearchRamp = 42 / (1 + Math.exp(-10 * (recentProgress - 0.58)));
  const recentGrowth = 150 * Math.pow(recentProgress, 1.38);

  return earlyAudience + recentGrowth + organicSearchRamp;
}

function getCampaignEffect(daysSinceLaunch: number) {
  return campaigns.reduce(
    (effect, campaign) => {
      const intensity = Math.exp(
        -Math.pow((daysSinceLaunch - campaign.peakDay) / campaign.width, 2),
      );

      return {
        lift: effect.lift + campaign.lift * intensity,
        engagementLift: effect.engagementLift + campaign.engagementLift * intensity,
        bounceDelta: effect.bounceDelta + campaign.bounceDelta * intensity,
      };
    },
    { lift: 0, engagementLift: 0, bounceDelta: 0 },
  );
}

function getActivitySlots(totalSessions: number) {
  const weights = Array.from({ length: 96 }, (_, slot) => {
    const hour = slot / 4;
    const morningResearch = Math.exp(-Math.pow((hour - 10.2) / 3.3, 2)) * 0.85;
    const afternoonEvaluation = Math.exp(-Math.pow((hour - 15.6) / 3.9, 2)) * 1.05;
    const eveningCatchup = Math.exp(-Math.pow((hour - 20.5) / 3.2, 2)) * 0.42;
    const overnight = hour < 5 ? 0.05 : 0;

    return 0.08 + morningResearch + afternoonEvaluation + eveningCatchup + overnight;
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
