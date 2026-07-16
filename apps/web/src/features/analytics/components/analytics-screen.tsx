import Loader from "@/components/loader"
import { Surface } from "@/components/ui/surface"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Text } from "@/components/ui/text"
import { Trans, useLingui } from "@lingui/react/macro"
import { useProject } from "@/hooks/use-project"
import { orpc } from "@/utils/orpc"
import {
  Bing,
  Duckduckgo,
  Facebook,
  Google,
  Instagram,
  Linkedin,
  Nextdoor,
  Openai,
  OpenaiChatgpt,
  Reddit,
  Youtube,
  Yelp,
} from "@thesvg/react"
import type { SvgIconProps } from "@thesvg/react"
import { useQuery } from "@tanstack/react-query"
import { Loader2, MousePointer2 } from "lucide-react"
import type { ForwardRefExoticComponent, RefAttributes } from "react"
import { useEffect, useMemo, useState } from "react"

import { USE_MOCK_ANALYTICS_DATA, ranges } from "@f/analytics/lib/constants"
import type { RangeValue } from "@f/analytics/lib/constants"
import { createMockAnalyticsData } from "@f/analytics/lib/mock-data"
import type { AnalyticsDashboardData } from "@f/analytics/lib/types"
import {
  getRange,
  floorToTrafficBucket,
  addTrafficBucket,
  formatTrafficBucketKey,
  formatTrafficBucketLabel,
  formatDuration,
  formatSourceName,
  sum,
  getTrend,
} from "@f/analytics/lib/utils"

import { DeltaBadge } from "@f/analytics/components/delta-badge"
import { KpiCard } from "@f/analytics/components/kpi-card"
import { PerformanceScoreCard } from "@f/analytics/components/performance-score-card"
import { TrafficChart } from "@f/analytics/components/traffic-chart"

import { ActivityByHourCard } from "./realtime-visitors-card"
import { TrafficBreakdown } from "./traffic-breakdown"

export function AnalyticsScreen() {
  const { t } = useLingui()
  const { projectId } = useProject()
  const [timeRange, setTimeRange] = useState<RangeValue>("30d")
  const [pendingTimeRange, setPendingTimeRange] = useState<RangeValue | null>(null)
  const [showPendingSpinner, setShowPendingSpinner] = useState(false)
  const [displayAnalyticsData, setDisplayAnalyticsData] = useState<AnalyticsDashboardData | undefined>()
  const selectedRange = getRange(timeRange)
  const queryTimeRange = pendingTimeRange ?? timeRange
  const queryRange = getRange(queryTimeRange)

  const { from, to } = useMemo(() => {
    const endDate = new Date()
    const startDate = new Date(endDate)
    startDate.setDate(endDate.getDate() - selectedRange.days)

    return {
      from: startDate.toISOString(),
      to: endDate.toISOString(),
    }
  }, [selectedRange.days])

  const { from: queryFrom, to: queryTo } = useMemo(() => {
    const endDate = new Date()
    const startDate = new Date(endDate)
    startDate.setDate(endDate.getDate() - queryRange.days)

    return {
      from: startDate.toISOString(),
      to: endDate.toISOString(),
    }
  }, [queryRange.days])

  const { data, isFetching, isLoading } = useQuery(
    orpc.analytics.getDashboardStats.queryOptions({
      input: { projectId, from: queryFrom, to: queryTo },
    }),
  )
  const mockAnalyticsData = useMemo(
    () => createMockAnalyticsData(from, to),
    [from, to],
  )
  const analyticsData: AnalyticsDashboardData | typeof data =
    USE_MOCK_ANALYTICS_DATA ? mockAnalyticsData : displayAnalyticsData

  useEffect(() => {
    if (USE_MOCK_ANALYTICS_DATA) return
    setDisplayAnalyticsData(undefined)
    setPendingTimeRange(null)
  }, [projectId])

  useEffect(() => {
    setShowPendingSpinner(false)

    if (!pendingTimeRange) return

    const timeoutId = window.setTimeout(() => {
      setShowPendingSpinner(true)
    }, 400)

    return () => window.clearTimeout(timeoutId)
  }, [pendingTimeRange])

  useEffect(() => {
    if (USE_MOCK_ANALYTICS_DATA || !data || isFetching) return

    setDisplayAnalyticsData(data)

    if (pendingTimeRange === queryTimeRange) {
      setTimeRange(queryTimeRange)
      setPendingTimeRange(null)
    }
  }, [data, isFetching, pendingTimeRange, queryTimeRange])

  function handleTimeRangeChange(value: string) {
    const nextRange = value as RangeValue

    if (nextRange === timeRange) {
      setPendingTimeRange(null)
      return
    }

    if (USE_MOCK_ANALYTICS_DATA) {
      setTimeRange(nextRange)
      return
    }

    setPendingTimeRange(nextRange)
  }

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

  if (!analyticsData && isLoading && !USE_MOCK_ANALYTICS_DATA) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <Loader message={t`Loading analytics...`} />
      </div>
    )
  }

  const stats = analyticsData?.kpi || {
    visitors: 0,
    pageviews: 0,
    bounceRate: 0,
    avgDuration: 0,
    activeNow: 0,
    experienceScore: 0,
  }
  const totalSessions =
    sum(trafficData.map((point) => point.sessions)) || stats.pageviews
  const totalVisitors =
    stats.visitors || sum(trafficData.map((point) => point.visitors))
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
  const channels =
    analyticsData?.sources.map((source) => ({
      name: formatSourceName(source.name),
      value: source.value,
    })) || []
  const locationBreakdownGroups = [
    {
      id: "countries",
      label: t`Countries`,
      items:
        analyticsData?.countries.map((country) => ({
          name: formatCountryName(country.name, t`Unknown`),
          value: country.value,
          countryCode: getCountryCode(country.name),
        })) || [],
    },
  ]
  const pageBreakdownGroups = [
    {
      id: "pages",
      label: t`Pages`,
      items:
        analyticsData?.pages.map((page) => ({
          name: formatPageName(page.name, t`Home`),
          value: page.value,
        })) || [],
    },
  ]
  const sourceBreakdownGroups = [
    {
      id: "sources",
      label: t`Sources`,
      items: channels.map((channel) => ({
        name: channel.name,
        value: channel.value,
        icon: getSourceIcon(channel.name),
      })),
    },
  ]

  return (
    <main
      className="min-h-full px-3 pb-3 pt-[14px]"
      style={{
        fontFamily:
          'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
        letterSpacing: 0,
      }}
    >
      <div className="mx-auto w-full max-w-[1200px]">
        <div className="mb-[17px] flex items-center justify-between gap-4">
          <Text variant={"h5"} className="text-neutral-600 font-semibold">
            <Trans>Explore how your product is performing.</Trans>
          </Text>
          <Tabs
            value={pendingTimeRange ?? timeRange}
            onValueChange={handleTimeRangeChange}
            className="shrink-0"
          >
            <TabsList className="h-8">
              {ranges.map((range) => (
                <TabsTrigger
                  key={range.value}
                  value={range.value}
                  className="px-3 py-1 text-xs"
                >
                  <span className="flex items-center gap-1.5">
                    {showPendingSpinner && pendingTimeRange === range.value && (
                      <Loader2 className="size-3 animate-spin" />
                    )}
                    <span>{range.label}</span>
                  </span>
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>
        <div className="flex flex-col gap-3">

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <KpiCard
              label={t`Sessions`}
              value={totalSessions.toLocaleString()}
              delta={sessionTrend}
              color="#1288ff"
              data={trafficData}
              dataKey="sessions"
            />
            <KpiCard
              label={t`Unique users`}
              value={totalVisitors.toLocaleString()}
              delta={visitorTrend}
              color="#27d779"
              data={trafficData}
              dataKey="visitors"
            />
            <KpiCard
              label={t`Bounce rate`}
              value={`${(stats.bounceRate * 100).toFixed(1)}%`}
              delta={bounceTrend}
              color="#848994"
              data={trafficData}
              dataKey="bounceRate"
            />
            <KpiCard
              label={t`Session duration`}
              value={formatDuration(stats.avgDuration)}
              delta={durationTrend}
              color="#ff981a"
              data={trafficData}
              dataKey="avgDuration"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:items-stretch">
            <Surface className="flex min-w-0 flex-col p-card">
              <div className="flex items-start justify-between">
                <div>
                  <Text variant="subheading"><Trans>Sessions over time</Trans></Text>
                  <div className="mt-2 flex items-center gap-2">
                    <Text variant="metric" className="text-foreground">
                      {totalSessions.toLocaleString()}
                    </Text>
                    <DeltaBadge tone={sessionTrend.tone}>{sessionTrend.label}</DeltaBadge>
                  </div>

                </div>
                <div className="mt-[2px] flex items-center gap-[18px] text-[10px] leading-none text-[#737b86]">
                  <span className="flex items-center gap-[5px]">
                    <span className="h-[10px] w-[10px] rounded-full bg-[#096fe8]" />
                    <Trans>Sessions</Trans>
                  </span>
                  <span className="flex items-center gap-[5px]">
                    <span className="h-[10px] w-[10px] rounded-full bg-[#3ba1ff]" />
                    <Trans>Users</Trans>
                  </span>
                </div>
              </div>
              <div className="mt-4 w-full">
                <TrafficChart data={trafficData} />
              </div>
            </Surface>
            <div className="flex min-w-0 flex-col gap-3">
              <ActivityByHourCard
                activity={analyticsData?.activity ?? []}
                className="min-h-0 flex-1"
                rangeLabel={selectedRange.label}
              />
              <PerformanceScoreCard
                className="min-h-0 flex-1"
                score={stats.experienceScore}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 lg:grid-cols-2 xl:grid-cols-3">
            <TrafficBreakdown
              heading={t`Locations`}
              groups={locationBreakdownGroups}
              defaultGroupId="countries"
              emptyLabel={t`No location data yet`}
              className="h-[360px] w-full"
            />
            <TrafficBreakdown
              heading={t`Top pages`}
              groups={pageBreakdownGroups}
              defaultGroupId="pages"
              emptyLabel={t`No page views yet`}
              className="h-[360px] w-full"
            />
            <TrafficBreakdown
              heading={t`Source / channels`}
              groups={sourceBreakdownGroups}
              defaultGroupId="sources"
              emptyLabel={t`No source data yet`}
              className="h-[360px] w-full"
            />

          </div>
        </div>
      </div>
    </main>
  )
}

const countryDisplayNames = new Intl.DisplayNames(["en"], { type: "region" })

function getCountryCode(value: string) {
  const code = value.trim().toLowerCase()

  return /^[a-z]{2}$/.test(code) ? code : undefined
}

function formatCountryName(value: string, unknownLabel: string) {
  const code = getCountryCode(value)

  if (!code) {
    return value || unknownLabel
  }

  return countryDisplayNames.of(code.toUpperCase()) ?? code.toUpperCase()
}

function formatPageName(value: string, homeLabel: string) {
  const path = value || "/"

  if (path === "/") {
    return homeLabel
  }

  try {
    return decodeURI(path)
  } catch {
    return path
  }
}

function getSourceIcon(value: string) {
  const normalized = value.toLowerCase()

  if (normalized.includes("direct")) {
    return <MousePointer2 className="h-[17px] w-[17px]" strokeWidth={2.1} />
  }

  const SourceIcon = getSourceIconComponent(value)

  if (!SourceIcon) {
    return undefined
  }

  return (
    <SourceIcon
      width={18}
      height={18}
      className="block h-[18px] w-[18px]"
      aria-hidden="true"
      focusable="false"
    />
  )
}

type SvgComponent = ForwardRefExoticComponent<
  SvgIconProps & RefAttributes<SVGSVGElement>
>

function getSourceIconComponent(value: string): SvgComponent | undefined {
  const normalized = value.toLowerCase()

  if (normalized.includes("google")) return Google
  if (normalized.includes("chatgpt")) return OpenaiChatgpt
  if (normalized.includes("openai")) return Openai
  if (normalized.includes("reddit")) return Reddit
  if (normalized.includes("bing")) return Bing
  if (normalized.includes("youtube")) return Youtube
  if (normalized.includes("facebook")) return Facebook
  if (normalized.includes("linkedin")) return Linkedin
  if (normalized.includes("instagram")) return Instagram
  if (normalized.includes("duckduckgo")) return Duckduckgo
  if (normalized.includes("yelp")) return Yelp
  if (normalized.includes("nextdoor")) return Nextdoor

  return undefined
}
