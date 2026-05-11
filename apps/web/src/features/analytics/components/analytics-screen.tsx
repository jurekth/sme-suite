import Loader from "@/components/loader"
import { useProject } from "@/hooks/use-project"
import { orpc } from "@/utils/orpc"
import { useQuery } from "@tanstack/react-query"
import { useMemo, useState } from "react"
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"

const cardShadow =
  "shadow-[0_1px_0_rgba(15,23,42,0.04),0_8px_18px_rgba(15,23,42,0.08)]"

const USE_MOCK_ANALYTICS_DATA = true

const ranges = [
  { label: "7D", value: "7d", days: 7, bucketHours: 6 },
  { label: "30D", value: "30d", days: 30, bucketHours: 24 },
  { label: "90D", value: "90d", days: 90, bucketHours: 72 },
  { label: "12M", value: "12m", days: 365, bucketHours: 168 },
] as const

const deviceColors = ["#1089ff", "#0869d5", "#4eb4ff", "#74c7ff", "#9ad7ff"]

type RangeValue = (typeof ranges)[number]["value"]
type DeltaTone = "positive" | "neutral" | "negative"

interface AnalyticsTrafficBucket {
  date: string
  visitors: number
  sessions: number
  bounceRate: number
  avgDuration: number
}

interface AnalyticsDashboardData {
  kpi: {
    visitors: number
    pageviews: number
    bounceRate: number
    avgDuration: number
    activeNow: number
  }
  traffic: AnalyticsTrafficBucket[]
  sources: Array<{ name: string; value: number }>
  devices: Array<{ name: string; value: number }>
  pages: Array<{ name: string; value: number }>
  countries: Array<{ name: string; value: number }>
  activity: Array<{ slot: number; sessions: number }>
}

interface TrafficPoint {
  label: string
  visitors: number
  sessions: number
  bounceRate: number
  avgDuration: number
}

interface NamedValue {
  name: string
  value: number
  color?: string
}

const mockAnalyticsSources = [
  { name: "organic", value: 29100 },
  { name: "direct", value: 18650 },
  { name: "social", value: 14400 },
  { name: "referral", value: 10150 },
  { name: "paid search", value: 7820 },
  { name: "email", value: 4290 },
  { name: "display ads", value: 3230 },
  { name: "affiliate", value: 2360 },
  { name: "video", value: 2100 },
  { name: "newsletter", value: 1210 },
]

const mockAnalyticsDevices = [
  { name: "mobile", value: 52300 },
  { name: "desktop", value: 27200 },
  { name: "tablet", value: 4700 },
]

const mockAnalyticsPages = [
  { name: "/", value: 43800 },
  { name: "/pricing", value: 17400 },
  { name: "/services", value: 12850 },
  { name: "/contact", value: 9100 },
]

const mockAnalyticsCountries = [
  { name: "US", value: 48900 },
  { name: "GB", value: 13400 },
  { name: "CA", value: 10100 },
  { name: "DE", value: 7600 },
]

function createMockAnalyticsData(from: string, to: string): AnalyticsDashboardData {
  const rawTraffic: Array<{
    date: Date
    sessions: number
    visitors: number
    bounceRate: number
    avgDuration: number
  }> = []
  let currentDate = floorToTrafficBucket(new Date(from), 6)
  const endDate = new Date(to)
  let index = 0

  while (currentDate <= endDate && index < 1500) {
    const progress = index / 120
    const intraDay = [0.72, 0.94, 1.16, 1.04][index % 4] ?? 1
    const weeklyWave = Math.sin(index * 0.42) * 115
    const smallWave = Math.sin(index * 1.37) * 42
    const sessions = Math.max(
      80,
      Math.round((520 + progress * 410 + weeklyWave + smallWave) * intraDay),
    )

    rawTraffic.push({
      date: new Date(currentDate),
      sessions,
      visitors: Math.round(sessions * (0.7 + Math.sin(index * 0.21) * 0.025)),
      bounceRate: 0.39 + Math.sin(index * 0.18) * 0.035,
      avgDuration: 214 + Math.sin(index * 0.16) * 24 + progress * 12,
    })

    currentDate = addTrafficBucket(currentDate, 6)
    index += 1
  }

  const traffic = rawTraffic.map((point) => ({
    date: formatTrafficBucketKey(point.date),
    sessions: point.sessions,
    visitors: point.visitors,
    bounceRate: point.bounceRate,
    avgDuration: point.avgDuration,
  }))

  const visitors = sum(traffic.map((point) => point.visitors))
  const pageviews = sum(traffic.map((point) => point.sessions))

  return {
    kpi: {
      visitors,
      pageviews,
      bounceRate: average(traffic.map((point) => point.bounceRate)),
      avgDuration: average(traffic.map((point) => point.avgDuration)),
      activeNow: 18,
    },
    traffic,
    sources: mockAnalyticsSources,
    devices: mockAnalyticsDevices,
    pages: mockAnalyticsPages,
    countries: mockAnalyticsCountries,
    activity: [],
  }
}

function getRange(value: RangeValue): (typeof ranges)[number] {
  return ranges.find((range) => range.value === value) ?? ranges[1]!
}

function floorToTrafficBucket(date: Date, bucketHours: number) {
  if (bucketHours >= 24) {
    const bucketDays = bucketHours / 24
    const bucket = new Date(date)
    bucket.setUTCHours(0, 0, 0, 0)
    const dayOfYear = Math.floor(
      (bucket.getTime() -
        new Date(Date.UTC(bucket.getUTCFullYear(), 0, 0)).getTime()) /
        86400000,
    )
    const alignedDay = Math.floor(dayOfYear / bucketDays) * bucketDays
    bucket.setUTCMonth(0, alignedDay)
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

function formatTrafficBucketKey(date: Date) {
  const year = date.getUTCFullYear()
  const month = String(date.getUTCMonth() + 1).padStart(2, "0")
  const day = String(date.getUTCDate()).padStart(2, "0")
  const hour = String(date.getUTCHours()).padStart(2, "0")
  return `${year}-${month}-${day} ${hour}:00:00`
}

function formatTrafficBucketLabel(date: Date, timeRange: RangeValue) {
  if (timeRange === "7d") {
    return date.toLocaleDateString("en-US", { weekday: "short" })
  }

  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" })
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
  if (normalized === "desktop") return "Desktop"
  if (normalized === "mobile") return "Mobile"
  if (normalized === "tablet") return "Tablet"
  if (normalized === "bot") return "Bot"
  if (normalized === "unknown") return "Unknown"
  return formatTitleCase(value)
}

function formatSourceName(value: string) {
  const normalized = value.toLowerCase()
  if (normalized === "direct") return "Direct"
  if (normalized === "organic") return "Organic Search"
  if (normalized === "referral") return "Referral"
  if (normalized === "social") return "Social"
  return formatTitleCase(value)
}

function formatCompact(value: number) {
  if (value >= 1000) {
    const compact = value / 1000
    return `${Number.isInteger(compact) ? compact.toFixed(0) : compact.toFixed(1)}k`
  }

  return value.toLocaleString()
}

function formatDuration(seconds: number) {
  const minutes = Math.floor(seconds / 60)
  const remainingSeconds = Math.floor(seconds % 60)
  return `${minutes}m ${remainingSeconds}s`
}

function sum(values: number[]) {
  return values.reduce((total, value) => total + value, 0)
}

function average(values: number[]) {
  return values.length === 0 ? 0 : sum(values) / values.length
}

function getTrend(
  values: number[],
  mode: "sum" | "average" = "sum",
  lowerIsBetter = false,
): { label: string; tone: DeltaTone } {
  if (values.length < 2) {
    return { label: "0%", tone: "neutral" as DeltaTone }
  }

  const middle = Math.floor(values.length / 2)
  const previousValues = values.slice(0, middle)
  const currentValues = values.slice(middle)
  const previous = mode === "sum" ? sum(previousValues) : average(previousValues)
  const current = mode === "sum" ? sum(currentValues) : average(currentValues)

  if (previous === 0 && current === 0) {
    return { label: "0%", tone: "neutral" as DeltaTone }
  }

  if (previous === 0) {
    return { label: "↑ 100%", tone: lowerIsBetter ? "negative" : "positive" }
  }

  const change = ((current - previous) / previous) * 100
  const direction = change >= 0 ? "↑" : "↓"
  const improved = lowerIsBetter ? change <= 0 : change >= 0
  return {
    label: `${direction} ${Math.abs(change).toFixed(1)}%`,
    tone: improved ? "positive" : "negative",
  }
}

function DeltaBadge({
  tone,
  children,
}: {
  tone: DeltaTone
  children: string
}) {
  const className =
    tone === "positive"
      ? "bg-[#d8f7e8] text-[#00af55]"
      : tone === "negative"
        ? "bg-[#ffe1e1] text-[#d52f2f]"
        : "bg-[#e9eaec] text-[#22252a]"

  return (
    <span
      className={`rounded-full px-2 py-[3px] text-[11px] font-semibold leading-none ${className}`}
    >
      {children}
    </span>
  )
}

function ScreenshotTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean
  payload?: Array<{ name?: string; value?: number | string; color?: string }>
  label?: string | number
}) {
  if (!active || !payload?.length) return null

  return (
    <div className="rounded-[8px] border border-[#e4e5e7] bg-white px-3 py-2 text-[11px] shadow-[0_8px_18px_rgba(15,23,42,0.12)]">
      <p className="mb-1 font-semibold text-[#202126]">{label}</p>
      {payload.map((item) => (
        <p key={item.name} className="text-[#747b85]">
          {item.name}: {formatCompact(Number(item.value ?? 0))}
        </p>
      ))}
    </div>
  )
}

function SummaryCard({
  label,
  value,
  delta,
  color,
  data,
  dataKey,
}: {
  label: string
  value: string
  delta: { label: string; tone: DeltaTone }
  color: string
  data: TrafficPoint[]
  dataKey: keyof Pick<TrafficPoint, "sessions" | "visitors" | "bounceRate" | "avgDuration">
}) {
  return (
    <section
      className={`relative h-[132px] overflow-hidden rounded-[13px] border border-[#e7e7e7] bg-white ${cardShadow}`}
    >
      <div className="flex items-start justify-between px-[13px] pt-[14px]">
        <p className="text-[12px] font-medium leading-none text-[#666a73]">{label}</p>
      </div>
      <div className="mt-[17px] flex items-center justify-between px-[13px]">
        <p className="text-[22px] font-bold leading-none text-[#202126]">{value}</p>
        <DeltaBadge tone={delta.tone}>{delta.label}</DeltaBadge>
      </div>
      <div className="absolute bottom-[14px] left-0 h-[45px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 0, bottom: 2, left: 0 }}>
            <Line
              type="monotone"
              dataKey={dataKey}
              stroke={color}
              strokeWidth={1.5}
              dot={false}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  )
}

function TrafficChart({ data }: { data: TrafficPoint[] }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={data} margin={{ top: 2, right: 2, bottom: 0, left: -16 }}>
        <CartesianGrid vertical={false} stroke="#e8e9eb" strokeWidth={1} />
        <XAxis
          dataKey="label"
          axisLine={false}
          tickLine={false}
          interval="preserveStartEnd"
          minTickGap={28}
          tick={{ fill: "#737b86", fontSize: 9 }}
          dy={10}
        />
        <YAxis
          axisLine={false}
          tickLine={false}
          tick={{ fill: "#77808b", fontSize: 9 }}
          tickFormatter={formatCompact}
          width={45}
        />
        <Tooltip content={<ScreenshotTooltip />} cursor={{ stroke: "#d7d9dd" }} />
        <Line
          name="Sessions"
          type="monotone"
          dataKey="sessions"
          stroke="#096fe8"
          strokeWidth={2}
          dot={false}
          isAnimationActive={false}
        />
        <Line
          name="Users"
          type="monotone"
          dataKey="visitors"
          stroke="#3ba1ff"
          strokeWidth={2}
          dot={false}
          isAnimationActive={false}
        />
      </LineChart>
    </ResponsiveContainer>
  )
}

function DevicePanel({
  devices,
  totalSessions,
}: {
  devices: NamedValue[]
  totalSessions: number
}) {
  const total = sum(devices.map((device) => device.value))
  const displayTotal = total || totalSessions

  return (
    <section
      className={`h-[360px] rounded-[13px] border border-[#e4e5e7] bg-white ${cardShadow}`}
    >
      <div className="px-[13px] pt-[15px]">
        <h3 className="text-[14px] font-semibold leading-none text-[#202126]">
          Traffic by device
        </h3>
        <p className="mt-[6px] text-[12px] leading-none text-[#747b85]">
          How visitors are reaching your site.
        </p>
      </div>
      <div className="relative mx-auto mt-[40px] h-[148px] w-[148px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={devices}
              dataKey="value"
              cx="50%"
              cy="50%"
              innerRadius={63}
              outerRadius={74}
              paddingAngle={0}
              startAngle={88}
              endAngle={-272}
              isAnimationActive={false}
            >
              {devices.map((device) => (
                <Cell key={device.name} fill={device.color} stroke={device.color} />
              ))}
            </Pie>
            <Tooltip content={<ScreenshotTooltip />} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <p className="text-[22px] font-bold leading-none text-[#202126]">
            {formatCompact(displayTotal)}
          </p>
          <p className="mt-[6px] text-[9px] leading-none text-[#747b85]">Sessions</p>
        </div>
      </div>
      <div className="mx-auto mt-[45px] w-[193px] space-y-[11px]">
        {devices.slice(0, 5).map((device) => {
          const percent = total > 0 ? Math.round((device.value / total) * 100) : 0

          return (
            <div
              key={device.name}
              className="grid grid-cols-[12px_1fr_54px_37px] items-center gap-[8px] text-[11px] leading-none"
            >
              <span
                className="h-[10px] w-[10px] rounded-full"
                style={{ backgroundColor: device.color }}
              />
              <span className="font-medium text-[#202126]">{device.name}</span>
              <span className="text-right font-bold text-[#202126]">
                {formatCompact(device.value)}
              </span>
              <span className="text-right text-[#747b85]">{percent}%</span>
            </div>
          )
        })}
      </div>
    </section>
  )
}

function ChannelsPanel({ channels }: { channels: NamedValue[] }) {
  const chartData = channels.slice(0, 10)

  return (
    <section
      className={`h-[360px] rounded-[13px] border border-[#e4e5e7] bg-white ${cardShadow}`}
    >
      <div className="px-[13px] pt-[15px]">
        <h3 className="text-[14px] font-semibold leading-none text-[#202126]">
          Top channels
        </h3>
        <p className="mt-[6px] text-[12px] leading-none text-[#747b85]">
          Sessions by acquisition channel.
        </p>
      </div>
      <div className="mt-[22px] h-[265px] px-[24px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            layout="vertical"
            margin={{ top: 0, right: 4, bottom: 10, left: 74 }}
            barCategoryGap={11}
          >
            <CartesianGrid horizontal={false} stroke="#e8e9eb" />
            <XAxis
              type="number"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#737b86", fontSize: 9 }}
              tickFormatter={formatCompact}
              domain={[0, "dataMax"]}
            />
            <YAxis
              dataKey="name"
              type="category"
              axisLine={false}
              tickLine={false}
              width={80}
              tick={{ fill: "#6f7782", fontSize: 8.5 }}
            />
            <Tooltip content={<ScreenshotTooltip />} cursor={false} />
            <Bar dataKey="value" name="Sessions" fill="#1089f3" radius={[7, 7, 7, 7]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  )
}

export function AnalyticsScreen() {
  const { projectId } = useProject()
  const [timeRange, setTimeRange] = useState<RangeValue>("30d")
  const selectedRange = getRange(timeRange)

  const { from, to } = useMemo(() => {
    const endDate = new Date()
    const startDate = new Date(endDate)
    startDate.setDate(endDate.getDate() - selectedRange.days)

    return {
      from: startDate.toISOString(),
      to: endDate.toISOString(),
    }
  }, [selectedRange.days])

  const { data, isLoading } = useQuery(
    orpc.analytics.getDashboardStats.queryOptions({
      input: { projectId, from, to },
    }),
  )
  const mockAnalyticsData = useMemo(
    () => createMockAnalyticsData(from, to),
    [from, to],
  )
  const analyticsData: AnalyticsDashboardData | typeof data =
    USE_MOCK_ANALYTICS_DATA ? mockAnalyticsData : data

  const trafficData = useMemo(() => {
    const trafficDataMap = new Map(
      analyticsData?.traffic.map((entry) => [entry.date, entry]),
    )
    const buckets: Date[] = []
    let currentDate = floorToTrafficBucket(new Date(from), selectedRange.bucketHours)
    const endDate = new Date(to)

    let safety = 0
    while (currentDate <= endDate && safety < 1500) {
      buckets.push(new Date(currentDate))
      currentDate = addTrafficBucket(currentDate, selectedRange.bucketHours)
      safety += 1
    }

    return buckets.map((bucket) => {
      let visitors = 0
      let sessions = 0
      let bounceRateNumerator = 0
      let avgDurationNumerator = 0

      if (selectedRange.bucketHours <= 6) {
        const entry = trafficDataMap.get(formatTrafficBucketKey(bucket))
        visitors = entry?.visitors || 0
        sessions = entry?.sessions || 0
        if (entry && visitors > 0) {
          bounceRateNumerator = entry.bounceRate * visitors
          avgDurationNumerator = entry.avgDuration * visitors
        }
      } else {
        let subBucket = new Date(bucket)
        const bucketEnd = new Date(
          bucket.getTime() + selectedRange.bucketHours * 3600000,
        )

        while (subBucket < bucketEnd) {
          const entry = trafficDataMap.get(formatTrafficBucketKey(subBucket))
          const entryVisitors = entry?.visitors || 0
          visitors += entryVisitors
          sessions += entry?.sessions || 0
          if (entry && entryVisitors > 0) {
            bounceRateNumerator += entry.bounceRate * entryVisitors
            avgDurationNumerator += entry.avgDuration * entryVisitors
          }
          subBucket = new Date(subBucket.getTime() + 6 * 3600000)
        }
      }

      return {
        label: formatTrafficBucketLabel(bucket, timeRange),
        visitors,
        sessions,
        bounceRate: visitors > 0 ? bounceRateNumerator / visitors : 0,
        avgDuration: visitors > 0 ? avgDurationNumerator / visitors : 0,
      }
    })
  }, [analyticsData?.traffic, from, selectedRange.bucketHours, timeRange, to])

  if (isLoading && !USE_MOCK_ANALYTICS_DATA) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <Loader message="Loading analytics..." />
      </div>
    )
  }

  const stats = analyticsData?.kpi || {
    visitors: 0,
    pageviews: 0,
    bounceRate: 0,
    avgDuration: 0,
    activeNow: 0,
  }
  const totalSessions = sum(trafficData.map((point) => point.sessions)) || stats.pageviews
  const totalVisitors = stats.visitors || sum(trafficData.map((point) => point.visitors))
  const sessionTrend = getTrend(trafficData.map((point) => point.sessions))
  const visitorTrend = getTrend(trafficData.map((point) => point.visitors))
  const bounceTrend = getTrend(
    trafficData.map((point) => point.bounceRate),
    "average",
    true,
  )
  const durationTrend = getTrend(
    trafficData.map((point) => point.avgDuration),
    "average",
  )
  const devices =
    analyticsData?.devices.map((device, index) => ({
      name: formatDeviceName(device.name),
      value: device.value,
      color: deviceColors[index % deviceColors.length] ?? deviceColors[0]!,
    })) || []
  const channels =
    analyticsData?.sources.map((source) => ({
      name: formatSourceName(source.name),
      value: source.value,
    })) || []

  return (
    <main
      className="min-h-full bg-[#f3f3f3] px-3 pb-3 pt-[14px] text-[#202126]"
      style={{
        fontFamily:
          'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
        letterSpacing: 0,
      }}
    >
      <div className="mx-auto w-full max-w-[1017px]">
        <div className="mb-[17px] flex h-[14px] items-center justify-between">
          <p className="text-[12px] font-medium leading-none text-[#747b85]">
            Explore how your product is performing.
          </p>
          <div className="flex items-center rounded-full bg-[#e9eaed] p-[2px] text-[10px] font-medium leading-none text-[#737983]">
            {ranges.map((range) => (
              <button
                key={range.value}
                type="button"
                className={
                  range.value === timeRange
                    ? "rounded-full bg-white px-[10px] py-[6px] text-[#202126] shadow-[0_1px_2px_rgba(0,0,0,0.08)]"
                    : "px-[8px] py-[6px]"
                }
                onClick={() => setTimeRange(range.value)}
              >
                {range.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-[9px] sm:grid-cols-2 lg:grid-cols-4">
          <SummaryCard
            label="Sessions"
            value={totalSessions.toLocaleString()}
            delta={sessionTrend}
            color="#1288ff"
            data={trafficData}
            dataKey="sessions"
          />
          <SummaryCard
            label="Unique users"
            value={totalVisitors.toLocaleString()}
            delta={visitorTrend}
            color="#27d779"
            data={trafficData}
            dataKey="visitors"
          />
          <SummaryCard
            label="Bounce rate"
            value={`${(stats.bounceRate * 100).toFixed(1)}%`}
            delta={bounceTrend}
            color="#848994"
            data={trafficData}
            dataKey="bounceRate"
          />
          <SummaryCard
            label="Avg. session"
            value={formatDuration(stats.avgDuration)}
            delta={durationTrend}
            color="#ff981a"
            data={trafficData}
            dataKey="avgDuration"
          />
        </div>

        <section
          className={`mt-[11px] h-[291px] rounded-[13px] border border-[#e4e5e7] bg-white ${cardShadow}`}
        >
          <div className="flex items-start justify-between px-[13px] pt-[15px]">
            <div>
              <h2 className="text-[14px] font-semibold leading-none text-[#202126]">
                Sessions over time
              </h2>
              <div className="mt-[11px] flex items-center gap-[8px]">
                <span className="text-[22px] font-bold leading-none text-[#202126]">
                  {totalSessions.toLocaleString()}
                </span>
                <DeltaBadge tone={sessionTrend.tone}>{sessionTrend.label}</DeltaBadge>
              </div>
              <p className="mt-[8px] text-[10px] leading-none text-[#747b85]">
                vs. previous {Math.round(selectedRange.days / 2)} days in this range
              </p>
            </div>
            <div className="mt-[2px] flex items-center gap-[18px] text-[10px] leading-none text-[#737b86]">
              <span className="flex items-center gap-[5px]">
                <span className="h-[10px] w-[10px] rounded-full bg-[#096fe8]" />
                Sessions
              </span>
              <span className="flex items-center gap-[5px]">
                <span className="h-[10px] w-[10px] rounded-full bg-[#3ba1ff]" />
                Users
              </span>
            </div>
          </div>
          <div className="mt-[15px] h-[203px] px-[18px]">
            <TrafficChart data={trafficData} />
          </div>
        </section>

        <div className="mt-[13px] grid grid-cols-1 gap-[9px] lg:grid-cols-2">
          <DevicePanel devices={devices} totalSessions={totalSessions} />
          <ChannelsPanel channels={channels} />
        </div>
      </div>
    </main>
  )
}
