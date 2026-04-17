import { createFileRoute } from '@tanstack/react-router'
import { SiteWrapper } from '@/components/site-wrapper'
import Loader from '@/components/loader'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
    Download,
    Share2,
    Clock,
    MousePointerClick,
    Monitor,
    Eye,
    Globe
} from 'lucide-react'
import {
    Bar,
    BarChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
    CartesianGrid,
    PieChart,
    Pie,
    Cell,
    PolarRadiusAxis,
    RadialBar,
    RadialBarChart
} from 'recharts'
import { useQuery } from '@tanstack/react-query'
import { orpc } from '@/utils/orpc'
import { useMemo, useState } from 'react'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"

const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6'];
const TRAFFIC_BUCKET_HOURS_7D = 6;

function getTrafficBucketHours(timeRange: string): number {
    if (timeRange === "30d") return 12;
    if (timeRange === "year") return 168;
    return TRAFFIC_BUCKET_HOURS_7D;
}

function floorToTrafficBucket(date: Date, bucketHours: number) {
    if (bucketHours >= 24) {
        const bucketDays = bucketHours / 24;
        const bucket = new Date(date)
        bucket.setUTCHours(0, 0, 0, 0)
        const dayOfYear = Math.floor((bucket.getTime() - new Date(Date.UTC(bucket.getUTCFullYear(), 0, 0)).getTime()) / 86400000)
        const alignedDay = Math.floor(dayOfYear / bucketDays) * bucketDays
        bucket.setUTCDate(1 + alignedDay)
        return bucket
    }
    const bucket = new Date(date)
    bucket.setUTCMinutes(0, 0, 0)
    bucket.setUTCHours(Math.floor(bucket.getUTCHours() / bucketHours) * bucketHours)
    return bucket
}

function addTrafficBucket(date: Date, bucketHours: number) {
    const next = new Date(date)
    next.setUTCHours(next.getUTCHours() + bucketHours)
    return next
}

function formatTrafficBucketKey(date: Date, bucketHours: number) {
    if (bucketHours >= 24) {
        const year = date.getUTCFullYear()
        const month = String(date.getUTCMonth() + 1).padStart(2, "0")
        const day = String(date.getUTCDate()).padStart(2, "0")
        return `${year}-${month}-${day} 00:00:00`
    }
    const year = date.getUTCFullYear()
    const month = String(date.getUTCMonth() + 1).padStart(2, "0")
    const day = String(date.getUTCDate()).padStart(2, "0")
    const hour = String(date.getUTCHours()).padStart(2, "0")
    return `${year}-${month}-${day} ${hour}:00:00`
}

function formatTrafficBucketLabel(date: Date, timeRange: string) {
    if (timeRange === "7d") {
        return date.toLocaleDateString('en-US', { weekday: 'short' }) + " " + formatHour(date.getHours())
    }

    if (timeRange === "30d") {
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    }

    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}
const ACTIVITY_SLOTS_PER_HOUR = 4;
const ACTIVITY_TOTAL_SLOTS = 24 * ACTIVITY_SLOTS_PER_HOUR;
const ACTIVITY_GRADIENT_SAMPLES = 768;

const TEST_ACTIVITY_DATA: { slot: number; sessions: number }[] = [
    { slot: 0, sessions: 1 }, { slot: 1, sessions: 0 }, { slot: 2, sessions: 0 }, { slot: 3, sessions: 1 },
    { slot: 4, sessions: 0 }, { slot: 5, sessions: 1 }, { slot: 6, sessions: 0 }, { slot: 7, sessions: 0 },
    { slot: 8, sessions: 2 }, { slot: 9, sessions: 3 }, { slot: 10, sessions: 5 }, { slot: 11, sessions: 8 },
    { slot: 12, sessions: 15 }, { slot: 13, sessions: 22 }, { slot: 14, sessions: 18 }, { slot: 15, sessions: 30 },
    { slot: 16, sessions: 42 }, { slot: 17, sessions: 51 }, { slot: 18, sessions: 58 }, { slot: 19, sessions: 63 },
    { slot: 20, sessions: 71 }, { slot: 21, sessions: 68 }, { slot: 22, sessions: 74 }, { slot: 23, sessions: 80 },
    { slot: 24, sessions: 76 }, { slot: 25, sessions: 72 }, { slot: 26, sessions: 78 }, { slot: 27, sessions: 85 },
    { slot: 28, sessions: 82 }, { slot: 29, sessions: 77 }, { slot: 30, sessions: 88 }, { slot: 31, sessions: 92 },
    { slot: 32, sessions: 86 }, { slot: 33, sessions: 79 }, { slot: 34, sessions: 95 }, { slot: 35, sessions: 102 },
    { slot: 36, sessions: 98 }, { slot: 37, sessions: 105 }, { slot: 38, sessions: 112 }, { slot: 39, sessions: 108 },
    { slot: 40, sessions: 115 }, { slot: 41, sessions: 120 }, { slot: 42, sessions: 25 }, { slot: 43, sessions: 118 },
    { slot: 44, sessions: 125 }, { slot: 45, sessions: 130 }, { slot: 46, sessions: 135 }, { slot: 47, sessions: 128 },
    { slot: 48, sessions: 138 }, { slot: 49, sessions: 142 }, { slot: 50, sessions: 145 }, { slot: 51, sessions: 140 },
    { slot: 52, sessions: 148 }, { slot: 53, sessions: 152 }, { slot: 54, sessions: 132 }, { slot: 55, sessions: 146 },
    { slot: 56, sessions: 130 }, { slot: 57, sessions: 138 }, { slot: 58, sessions: 128 }, { slot: 59, sessions: 122 },
    { slot: 60, sessions: 115 }, { slot: 61, sessions: 108 }, { slot: 62, sessions: 95 }, { slot: 63, sessions: 88 },
    { slot: 64, sessions: 80 }, { slot: 65, sessions: 72 }, { slot: 66, sessions: 63 }, { slot: 67, sessions: 54 },
    { slot: 68, sessions: 48 }, { slot: 69, sessions: 40 }, { slot: 70, sessions: 35 }, { slot: 71, sessions: 28 },
    { slot: 72, sessions: 22 }, { slot: 73, sessions: 18 }, { slot: 74, sessions: 12 }, { slot: 75, sessions: 8 },
    { slot: 76, sessions: 5 }, { slot: 77, sessions: 4 }, { slot: 78, sessions: 3 }, { slot: 79, sessions: 2 },
    { slot: 80, sessions: 1 }, { slot: 81, sessions: 0 }, { slot: 82, sessions: 0 }, { slot: 83, sessions: 0 },
    { slot: 88, sessions: 1 }, { slot: 92, sessions: 1 }, { slot: 95, sessions: 2 },
];

const DEVICE_LABELS: Record<string, string> = {
    desktop: "Desktop",
    mobile: "Mobile",
    tablet: "Tablet",
    bot: "Bot",
    unknown: "Unknown",
}

function formatTitleCase(value: string) {
    return value
        .replace(/[-_]+/g, " ")
        .replace(/\s+/g, " ")
        .trim()
        .replace(/\b\w/g, (letter) => letter.toUpperCase())
}

function formatDeviceName(value: string) {
    const normalized = value.toLowerCase()
    return DEVICE_LABELS[normalized] ?? formatTitleCase(value)
}

function formatSourceName(value: string) {
    const normalized = value.toLowerCase()

    if (normalized === "direct") return "Direct traffic"
    if (normalized === "organic") return "Organic search"
    if (normalized === "referral") return "Referrals"
    if (normalized === "social") return "Social media"

    return formatTitleCase(value)
}

function formatPageName(value: string) {
    if (value === "/" || value.toLowerCase() === "home") return "Home page"
    return value
}

const COUNTRY_NAMES: Record<string, string> = {
    AF: "Afghanistan", AL: "Albania", DZ: "Algeria", AD: "Andorra", AO: "Angola",
    AG: "Antigua and Barbuda", AR: "Argentina", AM: "Armenia", AU: "Australia", AT: "Austria",
    AZ: "Azerbaijan", BS: "Bahamas", BH: "Bahrain", BD: "Bangladesh", BB: "Barbados",
    BY: "Belarus", BE: "Belgium", BZ: "Belize", BJ: "Benin", BT: "Bhutan",
    BO: "Bolivia", BA: "Bosnia and Herzegovina", BW: "Botswana", BR: "Brazil", BN: "Brunei",
    BG: "Bulgaria", BF: "Burkina Faso", BI: "Burundi", KH: "Cambodia", CM: "Cameroon",
    CA: "Canada", CV: "Cape Verde", CF: "Central African Republic", TD: "Chad", CL: "Chile",
    CN: "China", CO: "Colombia", KM: "Comoros", CG: "Congo", CD: "Congo (DRC)",
    CR: "Costa Rica", CI: "Côte d'Ivoire", HR: "Croatia", CU: "Cuba", CY: "Cyprus",
    CZ: "Czech Republic", DK: "Denmark", DJ: "Djibouti", DM: "Dominica", DO: "Dominican Republic",
    EC: "Ecuador", EG: "Egypt", SV: "El Salvador", GQ: "Equatorial Guinea", ER: "Eritrea",
    EE: "Estonia", SZ: "Eswatini", ET: "Ethiopia", FJ: "Fiji", FI: "Finland",
    FR: "France", GA: "Gabon", GM: "Gambia", GE: "Georgia", DE: "Germany",
    GH: "Ghana", GR: "Greece", GD: "Grenada", GT: "Guatemala", GN: "Guinea",
    GW: "Guinea-Bissau", GY: "Guyana", HT: "Haiti", HN: "Honduras", HU: "Hungary",
    IS: "Iceland", IN: "India", ID: "Indonesia", IR: "Iran", IQ: "Iraq",
    IE: "Ireland", IL: "Israel", IT: "Italy", JM: "Jamaica", JP: "Japan",
    JO: "Jordan", KZ: "Kazakhstan", KE: "Kenya", KI: "Kiribati", KP: "North Korea",
    KR: "South Korea", KW: "Kuwait", KG: "Kyrgyzstan", LA: "Laos", LV: "Latvia",
    LB: "Lebanon", LS: "Lesotho", LR: "Liberia", LY: "Libya", LI: "Liechtenstein",
    LT: "Lithuania", LU: "Luxembourg", MG: "Madagascar", MW: "Malawi", MY: "Malaysia",
    MV: "Maldives", ML: "Mali", MT: "Malta", MH: "Marshall Islands", MR: "Mauritania",
    MU: "Mauritius", MX: "Mexico", FM: "Micronesia", MD: "Moldova", MC: "Monaco",
    MN: "Mongolia", ME: "Montenegro", MA: "Morocco", MZ: "Mozambique", MM: "Myanmar",
    NA: "Namibia", NR: "Nauru", NP: "Nepal", NL: "Netherlands", NZ: "New Zealand",
    NI: "Nicaragua", NE: "Niger", NG: "Nigeria", MK: "North Macedonia", NO: "Norway",
    OM: "Oman", PK: "Pakistan", PW: "Palau", PS: "Palestine", PA: "Panama",
    PG: "Papua New Guinea", PY: "Paraguay", PE: "Peru", PH: "Philippines", PL: "Poland",
    PT: "Portugal", QA: "Qatar", RO: "Romania", RU: "Russia", RW: "Rwanda",
    KN: "Saint Kitts and Nevis", LC: "Saint Lucia", VC: "Saint Vincent and the Grenadines",
    WS: "Samoa", SM: "San Marino", ST: "São Tomé and Príncipe", SA: "Saudi Arabia",
    SN: "Senegal", RS: "Serbia", SC: "Seychelles", SL: "Sierra Leone", SG: "Singapore",
    SK: "Slovakia", SI: "Slovenia", SB: "Solomon Islands", SO: "Somalia", ZA: "South Africa",
    SS: "South Sudan", ES: "Spain", LK: "Sri Lanka", SD: "Sudan", SR: "Suriname",
    SE: "Sweden", CH: "Switzerland", SY: "Syria", TW: "Taiwan", TJ: "Tajikistan",
    TZ: "Tanzania", TH: "Thailand", TL: "Timor-Leste", TG: "Togo", TO: "Tonga",
    TT: "Trinidad and Tobago", TN: "Tunisia", TR: "Turkey", TM: "Turkmenistan",
    TV: "Tuvalu", UG: "Uganda", UA: "Ukraine", AE: "United Arab Emirates",
    GB: "United Kingdom", US: "United States", UY: "Uruguay", UZ: "Uzbekistan",
    VU: "Vanuatu", VA: "Vatican City", VE: "Venezuela", VN: "Vietnam",
    YE: "Yemen", ZM: "Zambia", ZW: "Zimbabwe",
}

function formatCountryName(code: string) {
    return COUNTRY_NAMES[code.toUpperCase()] ?? formatTitleCase(code)
}

function pluralize(count: number, singular: string, plural = `${singular}s`) {
    return `${count.toLocaleString()} ${count === 1 ? singular : plural}`
}

function formatHour(hour: number) {
    if (hour === 0) return "12 AM"
    if (hour === 12) return "12 PM"
    return hour < 12 ? `${hour} AM` : `${hour - 12} PM`
}

// Old thermal colorscheme:
// const stops: [number, [number, number, number]][] = [
//     [0.00, [55, 20, 110]],  // dark purple
//     [0.20, [120, 30, 160]],  // violet
//     [0.40, [180, 40, 160]],  // magenta-purple
//     [0.60, [220, 70, 120]],  // pink-magenta
//     [0.8, [230, 110, 60]],  // salmon-orange
//     [1.0, [230, 180, 120]], // orange-yellow
// ];
const stops: [number, [number, number, number]][] = [
    [0.00, [234, 234, 240]],
    [0.25, [190, 190, 200]],
    [0.50, [130, 130, 148]],
    [0.75, [75, 75, 95]],
    [1.00, [30, 30, 48]],
];

function lerp(a: number, b: number, t: number) { return a + (b - a) * t; }

function smootherStep(t: number) {
    return t * t * t * (t * (t * 6 - 15) + 10);
}

function clamp(value: number, min: number, max: number) {
    return Math.max(min, Math.min(max, value));
}

function catmullRom(p0: number, p1: number, p2: number, p3: number, t: number) {
    const t2 = t * t;
    const t3 = t2 * t;

    return 0.5 * (
        2 * p1 +
        (-p0 + p2) * t +
        (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 +
        (-p0 + 3 * p1 - 3 * p2 + p3) * t3
    );
}

function thermalColor(t: number): [number, number, number] {
    t = clamp(t, 0, 1);
    for (let i = 1; i < stops.length; i++) {
        const [p0, c0] = stops[i - 1];
        const [p1, c1] = stops[i];
        if (t <= p1) {
            const s = smootherStep((t - p0) / (p1 - p0));
            const r = Math.round(lerp(c0[0], c1[0], s));
            const g = Math.round(lerp(c0[1], c1[1], s));
            const b = Math.round(lerp(c0[2], c1[2], s));
            return [r, g, b];
        }
    }
    return [255, 255, 220];
}

function getActivityColor(value: number, max: number) {
    if (value <= 0) return thermalColor(0);
    const t = Math.max(0.08, value / Math.max(max, 1));
    const rgb = thermalColor(t);
    return rgb;
}

function rgbToCss(rgb: [number, number, number]) {
    return `rgb(${rgb[0]},${rgb[1]},${rgb[2]})`;
}

function getRadialEndAngle(value: number, max: number) {
    if (max <= 0) return 0
    return Math.max(12, Math.min(300, (value / max) * 300))
}

export const Route = createFileRoute('/_authenticated/project/$projectId/analytics')({
    component: RouteComponent,
})

function RouteComponent() {
    const { projectId } = Route.useParams()
    const [timeRange, setTimeRange] = useState("7d")

    const { from, to, label } = useMemo(() => {
        const today = new Date();
        const startDate = new Date();
        let label = "Last 7 Days";

        if (timeRange === "30d") {
            startDate.setDate(today.getDate() - 30);
            label = "Last 30 Days";
        } else if (timeRange === "year") {
            startDate.setFullYear(today.getFullYear() - 1);
            label = "Last 1 Year";
        } else {
            // Default 7d
            startDate.setDate(today.getDate() - 7);
            label = "Last 7 Days";
        }

        return {
            from: startDate.toISOString(),
            to: today.toISOString(),
            label
        };
    }, [timeRange]);

    const { data, isLoading } = useQuery(orpc.analytics.getDashboardStats.queryOptions({
        input: {
            projectId,
            from,
            to
        }
    }))

    // Generate traffic buckets at 2x resolution of 7d for any time range.
    // 7d uses 6-hour buckets (28 bars), 30d uses 12-hour (~60 bars), year uses 7-day (~52 bars).
    const bucketHours = getTrafficBucketHours(timeRange);

    const trafficBuckets = useMemo(() => {
        const buckets = [];
        let currentDate = floorToTrafficBucket(new Date(from), bucketHours);
        const endDate = new Date(to);

        let safety = 0;
        while (currentDate <= endDate && safety < 1500) {
            buckets.push(new Date(currentDate));
            currentDate = addTrafficBucket(currentDate, bucketHours);
            safety++;
        }
        return buckets;
    }, [from, to, bucketHours]);

    if (isLoading) {
        return (
            <SiteWrapper title="Analytics">
                <div className="flex h-[50vh] items-center justify-center">
                    <Loader message="Loading analytics..." />
                </div>
            </SiteWrapper>
        )
    }

    const stats = data?.kpi || { visitors: 0, pageviews: 0, bounceRate: 0, avgDuration: 0, activeNow: 0 }

    // Fill in missing dates and aggregate 6-hour backend data into display buckets.
    // Backend always returns 6-hour data points; for 30d/year we merge them into larger buckets.
    const trafficDataMap = new Map(data?.traffic.map(d => [d.date, d]));

    const trafficData = trafficBuckets.map(bucket => {
        const bucketHours = getTrafficBucketHours(timeRange);
        let visitors = 0;
        let sessions = 0;

        if (bucketHours <= 6) {
            const entry = trafficDataMap.get(formatTrafficBucketKey(bucket, bucketHours));
            visitors = entry?.visitors || 0;
            sessions = entry?.sessions || 0;
        } else {
            // Aggregate all 6-hour sub-buckets that fall within this display bucket
            let current = new Date(bucket);
            const bucketEnd = new Date(bucket.getTime() + bucketHours * 3600000);
            while (current < bucketEnd) {
                const key = `${current.getUTCFullYear()}-${String(current.getUTCMonth() + 1).padStart(2, "0")}-${String(current.getUTCDate()).padStart(2, "0")} ${String(current.getUTCHours()).padStart(2, "0")}:00:00`;
                const entry = trafficDataMap.get(key);
                visitors += entry?.visitors || 0;
                sessions += entry?.sessions || 0;
                current = new Date(current.getTime() + 6 * 3600000);
            }
        }

        return {
            date: formatTrafficBucketLabel(bucket, timeRange),
            visitors,
            sessions,
        };
    });

    const sourcesData = data?.sources.map((source) => ({
        ...source,
        name: formatSourceName(source.name),
    })) || []
    const pagesData = data?.pages.map((page) => ({
        ...page,
        name: formatPageName(page.name),
    })) || []
    const deviceData = data?.devices.map((d, i) => ({
        ...d,
        name: formatDeviceName(d.name),
        color: COLORS[i % COLORS.length]
    })) || []
    const countriesData = data?.countries.map((c) => ({
        ...c,
        code: c.name,
        name: formatCountryName(c.name),
    })) || []

    const USE_TEST_ACTIVITY = false;
    const activityDataMap = new Map((USE_TEST_ACTIVITY ? TEST_ACTIVITY_DATA : data?.activity)?.map(d => [d.slot, d.sessions]))

    const activityRawValues = Array.from({ length: ACTIVITY_TOTAL_SLOTS }, (_, i) =>
        activityDataMap.get(i) || 0
    )

    const activitySlotValues = activityRawValues.map((v, i) => {
        const prev = activityRawValues[clamp(i - 1, 0, ACTIVITY_TOTAL_SLOTS - 1)]
        const next = activityRawValues[clamp(i + 1, 0, ACTIVITY_TOTAL_SLOTS - 1)]
        return prev * 0.25 + v * 0.5 + next * 0.25
    })

    const activityMax = Math.max(...activitySlotValues, 1)

    const activityHeatmapData = Array.from({ length: ACTIVITY_GRADIENT_SAMPLES }, (_, i) => {
        const slotPosition = (i / Math.max(ACTIVITY_GRADIENT_SAMPLES - 1, 1)) * (ACTIVITY_TOTAL_SLOTS - 1)
        const slot = Math.floor(slotPosition)
        const t = slotPosition - slot
        const p0 = activitySlotValues[clamp(slot - 1, 0, ACTIVITY_TOTAL_SLOTS - 1)]
        const p1 = activitySlotValues[clamp(slot, 0, ACTIVITY_TOTAL_SLOTS - 1)]
        const p2 = activitySlotValues[clamp(slot + 1, 0, ACTIVITY_TOTAL_SLOTS - 1)]
        const p3 = activitySlotValues[clamp(slot + 2, 0, ACTIVITY_TOTAL_SLOTS - 1)]
        const sessions = clamp(catmullRom(p0, p1, p2, p3, t), 0, activityMax)

        return { slot: i, sessions }
    })






    const activityHeatmapGradient = `linear-gradient(90deg in oklab, ${activityHeatmapData
        .map((slot) => {
            const position = (slot.slot / Math.max(activityHeatmapData.length - 1, 1)) * 100
            return `${rgbToCss(getActivityColor(slot.sessions, activityMax))} ${position}%`
        })
        .join(", ")})`

    const visitorRadialMax = Math.max(stats.visitors, stats.pageviews, 1)
    const engagementScore = Math.max(0, Math.min(100, Math.round((1 - stats.bounceRate) * 100)))

    // Format duration
    const minutes = Math.floor(stats.avgDuration / 60);
    const seconds = Math.floor(stats.avgDuration % 60);
    const durationStr = `${minutes}m ${seconds}s`;

    return (
        <SiteWrapper title="Analytics">
            <div className="space-y-8 p-8 max-w-[1600px] mx-auto w-full">

                {/* --- Header --- */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h2 className="text-3xl font-bold tracking-tight flex items-center gap-3">
                            Analytics
                            <Badge variant="outline" className="border-green-200 bg-green-50 text-green-700 gap-1.5 px-2 py-0.5">
                                <span className="relative flex h-2 w-2">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                                    <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                                </span>
                                Live
                            </Badge>
                        </h2>
                        <p className="text-muted-foreground mt-1">
                            Performance metrics for {label.toLowerCase()}.
                        </p>
                    </div>

                    <div className="flex flex-col sm:flex-row items-center gap-3">
                        <Select value={timeRange} onValueChange={setTimeRange}>
                            <SelectTrigger className="w-[180px]">
                                <SelectValue placeholder="Select range" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="7d">Last 7 Days</SelectItem>
                                <SelectItem value="30d">Last 30 Days</SelectItem>
                                <SelectItem value="year">Last 1 Year</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>

                {/* --- 1. KPI Grid --- */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                    <KpiCard title="Total Visitors" value={stats.visitors.toLocaleString()} change="N/A" icon={Eye} />
                    <KpiCard title="Total Page Views" value={stats.pageviews.toLocaleString()} change="N/A" icon={Eye} />
                    <KpiCard title="Avg. Session" value={durationStr} change="N/A" icon={Clock} />
                    <KpiCard title="Bounce Rate" value={`${(stats.bounceRate * 100).toFixed(1)}%`} change="N/A" icon={MousePointerClick} />
                    <KpiCard title="Active Now" value={stats.activeNow} change="" icon={Monitor} isLive />
                </div>

                {/* --- 2. Traffic and Activity Charts --- */}

                <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
                    <Card className="lg:col-span-2 lg:row-span-2">
                        <CardHeader>
                            <CardTitle>Traffic Overview</CardTitle>
                            <CardDescription>Daily site visits.</CardDescription>
                        </CardHeader>
                        <CardContent className="pl-0">
                            <div className="h-[350px] w-full">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={trafficData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                                        <XAxis
                                            dataKey="date"
                                            stroke="#888888"
                                            fontSize={12}
                                            tickLine={false}
                                            axisLine={false}
                                            interval={timeRange === "7d" ? 3 : timeRange === "30d" ? 7 : 7}
                                        />
                                        <YAxis
                                            stroke="#888888"
                                            fontSize={12}
                                            tickLine={false}
                                            axisLine={false}
                                            tickFormatter={(value) => `${value}`}
                                        />
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                                        <Tooltip content={<TrafficTooltip />} />
                                        <Bar
                                            dataKey="sessions"
                                            name="Site visits"
                                            fill="#3b82f6"
                                            radius={[6, 6, 0, 0]}
                                        />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Daily Activity</CardTitle>
                            <CardDescription>Site visit activity by time of day, accumulated for up to 30 days.</CardDescription>
                        </CardHeader>
                        <CardContent className="pt-2">
                            <div className="space-y-4">
                                <div className="grid items-center gap-3 rounded-xl">
                                    <div
                                        title={`Daily activity: ${pluralize(activitySlotValues.reduce((total: number, v: number) => total + v, 0), "site visit")} across 24 hours`}
                                        className="h-12 overflow-hidden rounded-md border border-zinc-200 bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800"
                                        style={{ background: activityHeatmapGradient }}
                                    />
                                </div>
                                <div className="flex justify-between text-xs text-muted-foreground">
                                    <span>12 AM</span>
                                    <span>6 AM</span>
                                    <span>12 PM</span>
                                    <span>6 PM</span>
                                    <span>11 PM</span>
                                </div>
                                <div className="ml-auto w-28 space-y-1">
                                    <div
                                        aria-hidden="true"
                                        className="h-1.5 overflow-hidden rounded-full"
                                        style={{
                                            background: `linear-gradient(90deg in oklab, ${stops
                                                .map(([position, color]) => `rgb(${color.join(",")}) ${position * 100}%`)
                                                .join(", ")})`,
                                        }}
                                    />
                                    <div className="flex justify-between text-[10px] leading-none text-muted-foreground">
                                        <span>Quiet</span>
                                        <span>Busy</span>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="pb-2">
                            <CardTitle>Engagement Quality</CardTitle>
                            <CardDescription>Visitors who continue beyond one page.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <KpiCard title="Engagement Rate" value={engagementScore.toLocaleString()} change="N/A" icon={Eye} />
                            <p className="mt-2 text-center text-sm text-muted-foreground">
                                Bounce rate is {(stats.bounceRate * 100).toFixed(1)}%.
                            </p>
                        </CardContent>
                    </Card>
                </div>

                {/* --- 3. Split Details Section --- */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">

                    {/* Left: Top Sources */}
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <div>
                                <CardTitle>Top Sources</CardTitle>
                                <CardDescription>Traffic acquisition.</CardDescription>
                            </div>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            {sourcesData.map((source, i) => (
                                <div key={i} className="space-y-2">
                                    <div className="flex items-center justify-between text-sm">
                                        <span className="font-medium flex items-center gap-2">
                                            {source.name}
                                        </span>
                                        <span className="text-muted-foreground">{pluralize(source.value, "visit")}</span>
                                    </div>
                                    <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-primary rounded-full transition-all duration-500 ease-in-out"
                                            style={{ width: `${Math.min(100, (source.value / (sourcesData[0]?.value || 1)) * 100)}%` }}
                                        />
                                    </div>
                                </div>
                            ))}
                            {sourcesData.length === 0 && <div className="text-muted-foreground text-center py-4">No data yet</div>}
                        </CardContent>
                    </Card>

                    {/* Middle: Top Pages */}
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <div>
                                <CardTitle>Top Pages</CardTitle>
                                <CardDescription>Most visited content.</CardDescription>
                            </div>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            {pagesData.map((page, i) => (
                                <div key={i} className="space-y-2">
                                    <div className="flex items-center justify-between text-sm">
                                        <span className="font-medium flex items-center gap-2 truncate" title={page.name}>
                                            {page.name}
                                        </span>
                                        <span className="text-muted-foreground">{pluralize(page.value, "view")}</span>
                                    </div>
                                    <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-primary rounded-full transition-all duration-500 ease-in-out"
                                            style={{ width: `${Math.min(100, (page.value / (pagesData[0]?.value || 1)) * 100)}%` }}
                                        />
                                    </div>
                                </div>
                            ))}
                            {pagesData.length === 0 && <div className="text-muted-foreground text-center py-4">No data yet</div>}
                        </CardContent>
                    </Card>

                    {/* Countries */}
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <div>
                                <CardTitle>Top Countries</CardTitle>
                                <CardDescription>Visitor geolocation.</CardDescription>
                            </div>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            {countriesData.map((country, i) => (
                                <div key={i} className="space-y-2">
                                    <div className="flex items-center justify-between text-sm">
                                        <span className="font-medium flex items-center gap-2">
                                            <span className={`rounded-[4px] fi fi-${country.code.toLowerCase()}`} />
                                            {country.name}
                                        </span>
                                        <span className="text-muted-foreground">{pluralize(country.value, "visitor")}</span>
                                    </div>
                                    <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-primary rounded-full transition-all duration-500 ease-in-out"
                                            style={{ width: `${Math.min(100, (country.value / (countriesData[0]?.value || 1)) * 100)}%` }}
                                        />
                                    </div>
                                </div>
                            ))}
                            {countriesData.length === 0 && <div className="text-muted-foreground text-center py-4">No data yet</div>}
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Device Usage</CardTitle>
                            <CardDescription>By platform type.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="h-[200px] w-full relative">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={deviceData}
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={60}
                                            outerRadius={80}
                                            paddingAngle={5}
                                            dataKey="value"
                                        >
                                            {deviceData.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={entry.color} strokeWidth={0} />
                                            ))}
                                        </Pie>
                                        <Tooltip />
                                    </PieChart>
                                </ResponsiveContainer>
                                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                                    <span className="text-3xl font-bold">100%</span>
                                    <span className="text-xs text-muted-foreground uppercase">Total</span>
                                </div>
                            </div>

                            <div className="mt-6 space-y-3">
                                {deviceData.map((item, i) => (
                                    <div key={i} className="flex items-center justify-between text-sm">
                                        <div className="flex items-center gap-2">
                                            <div className="h-3 w-3 rounded-full" style={{ backgroundColor: item.color }} />
                                            <span>{item.name}</span>
                                        </div>
                                        <span className="font-medium">{item.value.toLocaleString()}</span>
                                    </div>
                                ))}
                                {deviceData.length === 0 && (
                                    <div className="text-muted-foreground text-center py-4">No data yet</div>
                                )}
                            </div>
                        </CardContent>
                    </Card>

                </div>
            </div>
        </SiteWrapper>
    )
}

interface TrafficTooltipPayload {
    dataKey?: string;
    value?: number | string;
}

function getTooltipValue(payload: TrafficTooltipPayload[] | undefined, key: string) {
    const value = payload?.find((item) => item.dataKey === key)?.value
    const numericValue = Number(value ?? 0)

    return Number.isFinite(numericValue) ? numericValue : 0
}

function TrafficTooltip({
    active,
    payload,
    label,
}: {
    active?: boolean;
    payload?: TrafficTooltipPayload[];
    label?: string | number;
}) {
    if (!active || !payload?.length) {
        return null
    }

    const visits = getTooltipValue(payload, "sessions")

    return (
        <div className="rounded-lg border bg-background px-3 py-2 shadow-md">
            <p className="text-sm font-medium">{label}</p>
            <p className="text-sm text-muted-foreground">
                {visits === 0
                    ? "No site visits recorded"
                    : `${pluralize(visits, "site visit")} recorded`}
            </p>
        </div>
    )
}

interface RadialMetricChartProps {
    value: number;
    label: string;
    color: string;
    max: number;
    suffix?: string;
    sizeClassName?: string;
}

function RadialMetricChart({ value, label, color, max, suffix = "", sizeClassName = "h-[120px]" }: RadialMetricChartProps) {
    const chartData = [{ metric: label, value, fill: color }]
    const endAngle = getRadialEndAngle(value, max)

    return (
        <div className={`relative w-full ${sizeClassName}`}>
            <ResponsiveContainer width="100%" height="100%">
                <RadialBarChart
                    data={chartData}
                    startAngle={0}
                    endAngle={endAngle}
                    outerRadius="84%"
                    innerRadius="70%"
                >
                    <PolarRadiusAxis tick={false} tickLine={false} axisLine={false} />
                    <RadialBar
                        dataKey="value"
                        background={{ fill: "hsl(var(--muted))" }}
                        cornerRadius={10}
                    />
                </RadialBarChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-bold leading-none">
                    {value.toLocaleString()}{suffix}
                </span>
                <span className="mt-1 text-xs text-muted-foreground">{label}</span>
            </div>
        </div>
    )
}

interface RadialMetricCardProps extends RadialMetricChartProps {
    title: string;
    note?: string;
}

function RadialMetricCard({ title, note, ...chartProps }: RadialMetricCardProps) {
    return (
        <Card className="relative overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-0">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                    {title}
                </CardTitle>
            </CardHeader>
            <CardContent className="pb-3 pt-1">
                <RadialMetricChart {...chartProps} />
                {note && (
                    <p className="text-muted-foreground mt-1 text-center text-xs">
                        {note}
                    </p>
                )}
            </CardContent>
        </Card>
    )
}

// --- Helper Component: KPI Card ---
interface KpiCardProps {
    title: string;
    value: string | number;
    change: string;
    icon: React.ComponentType<{ className?: string }>;
    trend?: "up" | "down";
    isLive?: boolean;
}

function KpiCard({ title, value, change, icon: Icon, trend = "up", isLive = false }: KpiCardProps) {
    const isPositive = trend === "up";
    return (
        <Card className="relative overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                    {title}
                </CardTitle>
                <Icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">{value}</div>
                <p className={`text-xs mt-1 flex items-center ${isLive ? 'text-green-600' : 'text-muted-foreground'}`}>
                    {!isLive && (
                        <span className={isPositive ? "text-green-600 mr-1" : "text-red-600 mr-1"}>
                            {change}
                        </span>
                    )}
                    {isLive ? "Live user count" : "from last month"}
                </p>
            </CardContent>
        </Card>
    )
}
