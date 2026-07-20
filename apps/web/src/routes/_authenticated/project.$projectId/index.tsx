import { createFileRoute, Link } from '@tanstack/react-router'
import {
  Card,
  CardContent,
} from '@/components/ui/card'
import { Surface } from '@/components/ui/surface'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table'
import { Text } from '@/components/ui/text'
import Loader from '@/components/loader'
import { SiteWrapper } from '@/components/site-wrapper'
import { useProject } from '@/hooks/use-project'
import { orpc } from '@/utils/orpc'
import { useQuery } from '@tanstack/react-query'
import { useEffect, useMemo, useState } from 'react'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'
import {
  ArrowRight,
  Plus,
  BarChart2,
  Globe,
  Check,
  ExternalLink,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { env } from "@sme-suite/env/web"
import { useSettingsStore } from "@/features/settings/lib/store"
import { UpgradeDialog } from "@/features/billing/components/upgrade-dialog"
import { LiveIndicatorDot } from '@/features/page-editor/components/live-indicator-dot'
import { KpiCard } from "@f/analytics/components/kpi-card"
import { DeltaBadge } from "@f/analytics/components/delta-badge"
import { ScreenshotTooltip } from "@f/analytics/components/screenshot-tooltip"
import {
  formatDuration,
  formatCompact,
  formatTrafficBucketLabel,
  getTrend,
  sum,
} from "@f/analytics/lib/utils"
import type { AnalyticsDashboardData, TrafficPoint } from "@f/analytics/lib/types"
import { Trans, useLingui } from "@lingui/react/macro"

// --- Helper Functions ---

function useBrandingVisited(projectId: string) {
  const [hasVisited, setHasVisited] = useState(false)

  useEffect(() => {
    setHasVisited(false)
  }, [projectId])

  const markVisited = () => {
    setHasVisited(true)
  }

  return { hasVisited, markVisited }
}

// --- Route Configuration ---

export const Route = createFileRoute('/_authenticated/project/$projectId/')({
  component: RouteComponent,
})

function RouteComponent() {
  const { projectId } = Route.useParams()
  const { data: project, isLoading, error } = useProject()
  const { hasVisited: hasVisitedBranding, markVisited: markBrandingVisited } = useBrandingVisited(projectId)
  const openProjectSettings = useSettingsStore((state) => state.openProjectSettings)
  const { t } = useLingui()

  const { data: customDomainData } = useQuery(
    orpc.project.getDomain.queryOptions({ input: { projectId } })
  )
  const { from, to } = useMemo(() => getOverviewRange(), [])
  const { data: analyticsData } = useQuery(
    orpc.analytics.getDashboardStats.queryOptions({
      input: { projectId, from, to },
    }),
  )
  const trafficData = useMemo(
    () => getOverviewTrafficData(analyticsData?.traffic, from),
    [analyticsData?.traffic, from],
  )
  const stats = analyticsData?.kpi ?? {
    visitors: 0,
    pageviews: 0,
    bounceRate: 0,
    avgDuration: 0,
    activeNow: 0,
    experienceScore: 0,
  }
  const totalVisitors = stats.visitors || sum(trafficData.map((point) => point.visitors))
  const totalPageviews = stats.pageviews || sum(trafficData.map((point) => point.sessions))
  const avgDuration =
    stats.avgDuration ||
    averageNonZero(trafficData.map((point) => point.avgDuration))
  const visitorTrend = getTrend(trafficData.map((point) => point.visitors))
  const durationTrend = getTrend(
    trafficData.map((point) => point.avgDuration),
    "average",
  )
  const pageviewTrend = getTrend(trafficData.map((point) => point.sessions))

  if (isLoading) return <div className="h-[80vh] flex items-center justify-center"><Loader message={t`Loading...`} /></div>
  if (error || !project) return <div className="p-8 text-center text-red-500"><Trans>Error loading project</Trans></div>

  const activeCustomDomain = customDomainData?.domain?.status === "active"
    ? customDomainData.domain.hostname
    : null
  const liveSiteHost = activeCustomDomain ?? (project.subdomain ? `${project.subdomain}.${env.VITE_PUBLIC_DOMAIN}` : null)

  const onboardingSteps = [
    { id: 1, label: t`Generate your first site`, completed: project.pages.length > 0 },
    { id: 2, label: t`Customize your branding`, completed: hasVisitedBranding },
    { id: 3, label: t`Publish your site`, completed: project.isPublished },
  ]

  const completedSteps = onboardingSteps.filter(s => s.completed).length
  const nextStepIndex = onboardingSteps.findIndex(s => !s.completed)

  return (
    <SiteWrapper title={t`Overview`}>
      <div className="px-3 pb-3 pt-[14px] max-w-[1200px] mx-auto w-full">

        {/* Header */}
        <div className="mb-[17px] flex items-center justify-between gap-4">
          <Text variant="h5" className="text-neutral-600 font-semibold">
            {project.name || t`Your site`} — <Trans>overview</Trans>
          </Text>
          <div className="flex shrink-0 gap-2">
            {project.isPublished && liveSiteHost && (
              <Button asChild variant="secondary" size="sm" className="h-8">
                <a href={`https://${liveSiteHost}`} target="_blank" rel="noreferrer">
                  <ExternalLink className="h-4 w-4" />
                  <Trans>View Live Site</Trans>
                </a>
              </Button>
            )}
            <Button asChild size="sm" className="h-8">
              <Link to="/project/$projectId/pages" params={{ projectId }}>
                <Trans>Edit Website</Trans> <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>

        <div className="flex flex-col gap-3">

          {/* KPI Stats Row */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <KpiCard
              label={t`Total Visitors`}
              value={totalVisitors.toLocaleString()}
              delta={visitorTrend}
              color="#27d779"
              data={trafficData}
              dataKey="visitors"
            />
            <KpiCard
              label={t`Avg. Session`}
              value={formatDuration(avgDuration)}
              delta={durationTrend}
              color="#1288ff"
              data={trafficData}
              dataKey="avgDuration"
            />
            <KpiCard
              label={t`Page Views`}
              value={totalPageviews.toLocaleString()}
              delta={pageviewTrend}
              color="#ff981a"
              data={trafficData}
              dataKey="sessions"
            />
            <Card className="relative h-42 overflow-hidden">
              <div className="flex flex-col gap-2">
                <Text variant="subheading"><Trans>Site Status</Trans></Text>
                <div className="flex items-center gap-2">
                  {project.isPublished ? (
                    <>
                      <LiveIndicatorDot />
                      <Text variant="metric" className="text-green-600"><Trans>Live</Trans></Text>
                    </>
                  ) : (
                    <Text variant="metric" className="text-yellow-500"><Trans>Unpublished</Trans></Text>
                  )}
                </div>
                <Text variant="body-sm" className="text-muted-foreground">
                  {project.isPublished
                    ? (liveSiteHost ? t`At ${liveSiteHost}` : t`No problems detected.`)
                    : t`Draft mode — only you can see it.`}
                </Text>
              </div>
            </Card>
          </div>

          {/* Main Content Grid */}
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-7">

            {/* Visitors + Page Views Chart */}
            <Surface className="col-span-4 flex min-w-0 flex-col p-card">
              <div className="flex items-start justify-between">
                <div>
                  <Text variant="subheading"><Trans>Visitors &amp; page views</Trans></Text>
                  <div className="mt-2 flex items-center gap-2">
                    <Text variant="metric" className="text-foreground">
                      {totalVisitors.toLocaleString()}
                    </Text>
                    <DeltaBadge tone={visitorTrend.tone}>{visitorTrend.label}</DeltaBadge>
                  </div>
                </div>
                <div className="mt-[2px] flex items-center gap-[18px] text-[10px] leading-none text-[#737b86]">
                  <span className="flex items-center gap-[5px]">
                    <span className="h-[10px] w-[10px] rounded-full bg-[#27d779]" />
                    <Trans>Visitors</Trans>
                  </span>
                  <span className="flex items-center gap-[5px]">
                    <span className="h-[10px] w-[10px] rounded-full bg-[#ff981a]" />
                    <Trans>Page views</Trans>
                  </span>
                </div>
              </div>
              <div className="mt-4 w-full">
                <ResponsiveContainer width="100%" aspect={3.5}>
                  <LineChart data={trafficData} margin={{ top: 2, right: 2, bottom: 0, left: -16 }}>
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
                    <Line
                      name="Visitors"
                      type="monotone"
                      dataKey="visitors"
                      stroke="#27d779"
                      strokeWidth={2}
                      dot={false}
                      isAnimationActive={false}
                    />
                    <Line
                      name="Page views"
                      type="monotone"
                      dataKey="sessions"
                      stroke="#ff981a"
                      strokeWidth={2}
                      dot={false}
                      isAnimationActive={false}
                    />
                    <Tooltip content={<ScreenshotTooltip />} cursor={{ stroke: "#d7d9dd" }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </Surface>

            {/* Getting Started — vertical timeline */}
            <Card className="col-span-4 md:col-span-2 lg:col-span-3">

              {/* Header */}
              <div className="flex items-center justify-between">
                <Text variant="subheading" className="text-neutral-700"><Trans>Launch checklist</Trans></Text>
                <div className="flex items-center gap-1.5">
                  {onboardingSteps.map((step, i) => (
                    <div
                      key={i}
                      className={cn(
                        "h-1.5 w-6 rounded-full transition-colors",
                        step.completed ? "bg-primary" : "bg-neutral-200"
                      )}
                    />
                  ))}
                  <span className="ml-1 text-[10px] text-neutral-400 tabular-nums">
                    {completedSteps}/{onboardingSteps.length}
                  </span>
                </div>
              </div>

              {/* Timeline steps */}
              <div className="mt-4 flex flex-col">
                {onboardingSteps.map((step, i) => {
                  const isNext = i === nextStepIndex
                  return (
                    <div
                      key={step.id}
                      className={cn(
                        "relative flex gap-3",
                        i < onboardingSteps.length - 1 && "pb-[18px]"
                      )}
                    >
                      {/* Connecting line */}
                      {i < onboardingSteps.length - 1 && (
                        <div className="absolute left-[11px] top-6 bottom-0 w-px bg-neutral-100" />
                      )}

                      {/* Step indicator */}
                      <div
                        className={cn(
                          "relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold transition-all",
                          step.completed
                            ? "bg-primary text-white"
                            : isNext
                              ? "border-2 border-primary bg-white text-primary ring-[3px] ring-primary/15"
                              : "border border-neutral-200 bg-white text-neutral-300"
                        )}
                      >
                        {step.completed
                          ? <Check className="h-[10px] w-[10px] stroke-[3]" />
                          : i + 1
                        }
                      </div>

                      {/* Step content */}
                      <div className="flex flex-1 items-center justify-between pt-[3px]">
                        <p className={cn(
                          "text-sm leading-none",
                          step.completed
                            ? "font-normal text-neutral-400 line-through decoration-neutral-300"
                            : isNext
                              ? "font-semibold text-foreground"
                              : "font-normal text-neutral-400"
                        )}>
                          {step.label}
                        </p>
                        {isNext && step.id === 1 && (
                          <Button size="sm" variant="ghost" className="h-5 px-1.5 text-xs text-primary hover:bg-primary/10 -mt-0.5" asChild>
                            <Link to="/project/$projectId/pages" params={{ projectId }}><Trans>Create →</Trans></Link>
                          </Button>
                        )}
                        {isNext && step.id === 2 && (
                          <Button size="sm" variant="ghost" className="h-5 px-1.5 text-xs text-primary hover:bg-primary/10 -mt-0.5" asChild onClick={markBrandingVisited}>
                            <Link to="/project/$projectId/branding" params={{ projectId }}><Trans>Set up →</Trans></Link>
                          </Button>
                        )}
                        {isNext && step.id === 3 && (
                          <Button size="sm" variant="ghost" className="h-5 px-1.5 text-xs text-primary hover:bg-primary/10 -mt-0.5" onClick={() => openProjectSettings(projectId)}>
                            <Trans>Publish →</Trans>
                          </Button>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>

              {/* Footer */}
              <div className="mt-4 border-t border-neutral-100 pt-3">
                <p className="text-xs text-muted-foreground">
                  <Trans>Need help?</Trans>{' '}
                  <a href="#" className="underline underline-offset-2"><Trans>Contact support</Trans></a>
                </p>
              </div>

            </Card>
          </div>

          {/* Bottom Row: Leads & Quick Actions */}
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-7">

            {/* Recent Leads */}
            <Card className="col-span-4">
              <div className="flex items-center justify-between">
                <div className="flex flex-col gap-1">
                  <Text variant="subheading" className="text-neutral-700"><Trans>Recent Leads</Trans></Text>
                  <Text variant="body-sm" className="text-muted-foreground"><Trans>Latest interactions from your site visitors.</Trans></Text>
                </div>
                <Button size="sm" variant="outline" asChild>
                  <Link to="/project/$projectId/analytics" params={{ projectId }}><Trans>View All</Trans></Link>
                </Button>
              </div>
              <CardContent className="px-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead><Trans>Contact</Trans></TableHead>
                      <TableHead><Trans>Source</Trans></TableHead>
                      <TableHead className="text-right"><Trans>Time</Trans></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow>
                      <TableCell colSpan={3} className="text-center h-24 text-muted-foreground">
                        <Trans>Form submissions coming soon. Share your site to get started!</Trans>
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card className="col-span-4 lg:col-span-3">
              <Text variant="subheading" className="text-neutral-700"><Trans>Quick Actions</Trans></Text>
              <CardContent className="grid gap-3 px-0 pt-2">
                <Button variant="outline" className="justify-start h-12" asChild>
                  <Link to="/project/$projectId/pages" params={{ projectId }}>
                    <Plus className="mr-2 h-4 w-4 bg-primary text-primary-foreground rounded-full p-0.5" />
                    <Trans>Create New Page</Trans>
                  </Link>
                </Button>
                <UpgradeDialog
                  featureName="Custom domains"
                  onSubscribedClick={() => openProjectSettings(projectId)}
                >
                  {({ onClick, disabled }) => (
                    <Button
                      variant="outline"
                      className="justify-start h-12"
                      onClick={onClick}
                      disabled={disabled}
                    >
                      <Globe className="mr-2 h-4 w-4" />
                      <Trans>Connect Custom Domain</Trans>
                    </Button>
                  )}
                </UpgradeDialog>
                <Button variant="outline" className="justify-start h-12" asChild>
                  <Link to="/project/$projectId/media" params={{ projectId }}>
                    <BarChart2 className="mr-2 h-4 w-4" />
                    <Trans>Configure SEO Settings</Trans>
                  </Link>
                </Button>
              </CardContent>
            </Card>

          </div>
        </div>
      </div>
    </SiteWrapper>
  )
}

function getOverviewRange() {
  const endDate = new Date()
  const startDate = new Date(endDate)
  startDate.setUTCDate(endDate.getUTCDate() - 6)
  startDate.setUTCHours(0, 0, 0, 0)

  return {
    from: startDate.toISOString(),
    to: endDate.toISOString(),
  }
}

function getOverviewTrafficData(
  traffic: AnalyticsDashboardData["traffic"] | undefined,
  from: string,
): TrafficPoint[] {
  const startDate = new Date(from)
  const dailyTraffic = new Map<string, DailyTrafficBucket>()

  for (let index = 0; index < 7; index += 1) {
    const date = new Date(startDate)
    date.setUTCDate(startDate.getUTCDate() + index)
    dailyTraffic.set(getDayKey(date), {
      label: formatTrafficBucketLabel(date, "7d"),
      visitors: 0,
      sessions: 0,
      bounceRateTotal: 0,
      avgDurationTotal: 0,
    })
  }

  for (const entry of traffic ?? []) {
    const date = parseTrafficDate(entry.date)
    const day = dailyTraffic.get(getDayKey(date))

    if (!day) continue

    day.visitors += entry.visitors
    day.sessions += entry.sessions
    day.bounceRateTotal += entry.bounceRate * entry.visitors
    day.avgDurationTotal += entry.avgDuration * entry.visitors
  }

  return Array.from(dailyTraffic.values()).map((day) => ({
    label: day.label,
    visitors: day.visitors,
    sessions: day.sessions,
    bounceRate: day.visitors > 0 ? day.bounceRateTotal / day.visitors : 0,
    avgDuration: day.visitors > 0 ? day.avgDurationTotal / day.visitors : 0,
  }))
}

interface DailyTrafficBucket {
  label: string
  visitors: number
  sessions: number
  bounceRateTotal: number
  avgDurationTotal: number
}

function parseTrafficDate(value: string) {
  return new Date(value.includes("T") ? value : `${value.replace(" ", "T")}Z`)
}

function getDayKey(date: Date) {
  const year = date.getUTCFullYear()
  const month = String(date.getUTCMonth() + 1).padStart(2, "0")
  const day = String(date.getUTCDate()).padStart(2, "0")

  return `${year}-${month}-${day}`
}

function averageNonZero(values: number[]) {
  const nonZeroValues = values.filter((value) => value > 0)

  if (!nonZeroValues.length) {
    return 0
  }

  return sum(nonZeroValues) / nonZeroValues.length
}
