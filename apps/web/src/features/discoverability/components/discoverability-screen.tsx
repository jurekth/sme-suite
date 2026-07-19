import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Surface } from "@/components/ui/surface"
import { Text } from "@/components/ui/text"
import { cn } from "@/lib/utils"
import { Trans, useLingui } from "@lingui/react/macro"
import {
  ArrowDown,
  ArrowUp,
  Bot,
  Check,
  ChevronRight,
  CircleAlert,
  Clock3,
  ExternalLink,
  Gauge,
  Globe2,
  MapPin,
  Search,
  Sparkles,
  Store,
} from "lucide-react"
import type { LucideIcon } from "lucide-react"
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
} from "recharts"

const VISIBILITY_TREND = [
  { label: "Jun 23", value: 48 },
  { label: "Jun 30", value: 51 },
  { label: "Jul 7", value: 58 },
  { label: "Jul 14", value: 62 },
  { label: "Today", value: 68 },
]

type ScoreTone = "blue" | "green" | "orange" | "purple"

const scoreToneClasses: Record<
  ScoreTone,
  { icon: string; indicator: string; track: string }
> = {
  blue: {
    icon: "bg-blue-50 text-blue-600",
    indicator: "[&_[data-slot=progress-indicator]]:bg-blue-500",
    track: "bg-blue-100",
  },
  green: {
    icon: "bg-emerald-50 text-emerald-600",
    indicator: "[&_[data-slot=progress-indicator]]:bg-emerald-500",
    track: "bg-emerald-100",
  },
  orange: {
    icon: "bg-orange-50 text-orange-600",
    indicator: "[&_[data-slot=progress-indicator]]:bg-orange-500",
    track: "bg-orange-100",
  },
  purple: {
    icon: "bg-purple-50 text-purple-600",
    indicator: "[&_[data-slot=progress-indicator]]:bg-purple-500",
    track: "bg-purple-100",
  },
}

export function DiscoverabilityScreen() {
  const { t } = useLingui()

  const scoreCards = [
    {
      label: t`PageSpeed score`,
      value: 92,
      summary: t`Fast`,
      detail: t`Desktop performance`,
      icon: Gauge,
      tone: "blue" as const,
    },
    {
      label: t`Google SEO score`,
      value: 88,
      summary: t`Good`,
      detail: t`Search essentials`,
      icon: Search,
      tone: "green" as const,
    },
    {
      label: t`Accessibility score`,
      value: 96,
      summary: t`Excellent`,
      detail: t`Inclusive experience`,
      icon: Globe2,
      tone: "orange" as const,
    },
    {
      label: t`Visibility score`,
      value: 68,
      summary: t`Growing`,
      detail: t`Search and AI presence`,
      icon: Sparkles,
      tone: "purple" as const,
    },
  ]

  const trackedQueries = [
    {
      query: t`local website designer`,
      googleRank: 7,
      rankChange: 3,
      llmRank: 2,
      llmSource: "ChatGPT",
    },
    {
      query: t`small business websites`,
      googleRank: 14,
      rankChange: 2,
      llmRank: 4,
      llmSource: "Gemini",
    },
    {
      query: t`website help near me`,
      googleRank: 23,
      rankChange: -1,
      llmRank: 6,
      llmSource: "Perplexity",
    },
  ]

  const seoChecks = [
    { label: t`Page titles`, detail: t`All 6 pages have unique titles`, state: "pass" as const },
    { label: t`Meta descriptions`, detail: t`All published pages are covered`, state: "pass" as const },
    { label: t`Sitemap`, detail: t`Generated and ready for search engines`, state: "pass" as const },
    { label: t`Image alt text`, detail: t`2 images are missing descriptions`, state: "warning" as const },
    { label: t`Structured data`, detail: t`Local business details are incomplete`, state: "warning" as const },
  ]

  const opportunities = [
    {
      title: t`Add your business schema`,
      description: t`Help Google and AI tools understand your services and location.`,
      impact: t`High impact`,
      icon: Store,
    },
    {
      title: t`Improve two image descriptions`,
      description: t`Clear alt text improves accessibility and image search.`,
      impact: t`Quick win`,
      icon: CircleAlert,
    },
    {
      title: t`Answer common customer questions`,
      description: t`Useful FAQ content makes your site easier for AI tools to cite.`,
      impact: t`AI visibility`,
      icon: Bot,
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
        <div className="mb-[17px] flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Text variant="h5" className="font-semibold text-neutral-600">
              <Trans>See how easily customers can find your business.</Trans>
            </Text>
            <div className="mt-1 flex items-center gap-2 text-xs text-neutral-400">
              <Clock3 className="size-3.5" />
              <Trans>Sample audit updated today</Trans>
            </div>
          </div>
          <Badge
            variant="outline"
            className="border-purple-200 bg-purple-50 text-purple-700"
          >
            <Sparkles className="size-3" />
            <Trans>Demo data</Trans>
          </Badge>
        </div>

        <div className="flex flex-col gap-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {scoreCards.map((score) => (
              <ScoreCard key={score.label} {...score} />
            ))}
          </div>

          <div className="grid grid-cols-1 gap-3 lg:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)]">
            <Surface className="min-w-0 overflow-hidden p-card">
              <div className="flex flex-col gap-4 border-b border-[#eef0f3] pb-5 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <Text variant="subheading"><Trans>Search & AI visibility</Trans></Text>
                  <div className="mt-2 flex items-end gap-2">
                    <Text variant="metric" className="text-3xl">68%</Text>
                    <span className="mb-1 inline-flex items-center gap-1 text-xs font-medium text-emerald-600">
                      <ArrowUp className="size-3" /> 12%
                    </span>
                  </div>
                  <Text variant="body-xs" className="mt-1 text-neutral-400">
                    <Trans>Estimated share of tracked search and AI answers</Trans>
                  </Text>
                </div>
                <div className="h-24 w-full sm:w-56">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={VISIBILITY_TREND} margin={{ top: 8, right: 4, bottom: 0, left: 4 }}>
                      <defs>
                        <linearGradient id="discoverability-fill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.28} />
                          <stop offset="100%" stopColor="#8b5cf6" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <XAxis dataKey="label" hide />
                      <Tooltip
                        cursor={{ stroke: "#8b5cf6", strokeOpacity: 0.2 }}
                        contentStyle={{ borderRadius: 8, borderColor: "#e5e7eb", fontSize: 12 }}
                        formatter={(value) => [`${value}%`, t`Visibility`]}
                      />
                      <Area
                        type="monotone"
                        dataKey="value"
                        stroke="#8b5cf6"
                        strokeWidth={2}
                        fill="url(#discoverability-fill)"
                        dot={false}
                        isAnimationActive={false}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="mt-4 overflow-x-auto">
                <div className="min-w-[590px]">
                  <div className="grid grid-cols-[minmax(220px,1fr)_120px_170px] gap-4 px-2 pb-2 text-[11px] font-semibold uppercase tracking-wide text-neutral-400">
                    <span><Trans>Tracked query</Trans></span>
                    <span><Trans>Google rank</Trans></span>
                    <span><Trans>LLM rank</Trans></span>
                  </div>
                  {trackedQueries.map((item) => (
                    <div
                      key={item.query}
                      className="grid grid-cols-[minmax(220px,1fr)_120px_170px] items-center gap-4 border-t border-[#f0f1f3] px-2 py-3"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-neutral-50 text-neutral-500">
                          <Search className="size-4" />
                        </span>
                        <Text variant="heading-sm" className="truncate">{item.query}</Text>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-sm font-semibold text-neutral-800">#{item.googleRank}</span>
                        <RankChange value={item.rankChange} />
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-sm font-semibold text-neutral-800">#{item.llmRank}</span>
                        <span className="text-xs text-neutral-400">{item.llmSource}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </Surface>

            <GoogleBusinessCard />
          </div>

          <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
            <Surface className="p-card">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <Text variant="subheading"><Trans>SEO essentials</Trans></Text>
                  <Text variant="body-sm" className="mt-1 text-neutral-400">
                    <Trans>3 of 5 checks are in great shape</Trans>
                  </Text>
                </div>
                <Badge variant="secondary" className="text-neutral-600">3/5</Badge>
              </div>
              <div className="mt-4 divide-y divide-[#f0f1f3]">
                {seoChecks.map((check) => (
                  <div key={check.label} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                    <span
                      className={cn(
                        "grid size-8 shrink-0 place-items-center rounded-full",
                        check.state === "pass"
                          ? "bg-emerald-50 text-emerald-600"
                          : "bg-amber-50 text-amber-600",
                      )}
                    >
                      {check.state === "pass" ? <Check className="size-4" /> : <CircleAlert className="size-4" />}
                    </span>
                    <div className="min-w-0">
                      <Text variant="heading-sm">{check.label}</Text>
                      <Text variant="body-xs" className="truncate text-neutral-400">{check.detail}</Text>
                    </div>
                  </div>
                ))}
              </div>
            </Surface>

            <Surface className="p-card">
              <div>
                <Text variant="subheading"><Trans>Recommended next steps</Trans></Text>
                <Text variant="body-sm" className="mt-1 text-neutral-400">
                  <Trans>Small improvements that can help more customers find you</Trans>
                </Text>
              </div>
              <div className="mt-4 divide-y divide-[#f0f1f3]">
                {opportunities.map(({ title, description, impact, icon: Icon }) => (
                  <div key={title} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                    <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-purple-50 text-purple-600">
                      <Icon className="size-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Text variant="heading-sm">{title}</Text>
                        <Badge variant="outline" className="px-1.5 py-0 text-[10px] text-neutral-500">{impact}</Badge>
                      </div>
                      <Text variant="body-xs" className="mt-0.5 text-neutral-400">{description}</Text>
                    </div>
                    <ChevronRight className="size-4 shrink-0 text-neutral-300" />
                  </div>
                ))}
              </div>
            </Surface>
          </div>
        </div>
      </div>
    </main>
  )
}

function ScoreCard({
  label,
  value,
  summary,
  detail,
  icon: Icon,
  tone,
}: {
  label: string
  value: number
  summary: string
  detail: string
  icon: LucideIcon
  tone: ScoreTone
}) {
  const toneClasses = scoreToneClasses[tone]

  return (
    <Card className="min-h-40 justify-between overflow-hidden">
      <div className="flex items-start justify-between gap-3">
        <div>
          <Text variant="subheading">{label}</Text>
          <div className="mt-2 flex items-baseline gap-1">
            <Text variant="metric" className="text-3xl">{value}</Text>
            <span className="text-xs font-medium text-neutral-400">/ 100</span>
          </div>
        </div>
        <span className={cn("grid size-9 place-items-center rounded-lg", toneClasses.icon)}>
          <Icon className="size-4" />
        </span>
      </div>
      <div>
        <div className="mb-2 flex items-center justify-between gap-2">
          <Text variant="heading-sm">{summary}</Text>
          <Text variant="body-xs" className="text-neutral-400">{detail}</Text>
        </div>
        <Progress
          value={value}
          aria-label={`${label}: ${value} out of 100`}
          className={cn("h-1.5", toneClasses.track, toneClasses.indicator)}
        />
      </div>
    </Card>
  )
}

function RankChange({ value }: { value: number }) {
  const improved = value > 0

  return (
    <span
      className={cn(
        "inline-flex items-center gap-0.5 text-[11px] font-medium",
        improved ? "text-emerald-600" : "text-red-500",
      )}
    >
      {improved ? <ArrowUp className="size-3" /> : <ArrowDown className="size-3" />}
      {Math.abs(value)}
    </span>
  )
}

function GoogleBusinessCard() {
  return (
    <Surface className="flex min-h-full flex-col overflow-hidden p-card">
      <div className="flex items-start justify-between gap-3">
        <span className="grid size-10 place-items-center rounded-xl bg-blue-50 text-blue-600">
          <MapPin className="size-5" />
        </span>
        <Badge variant="outline" className="border-neutral-200 bg-neutral-50 text-neutral-500">
          <Trans>Not connected</Trans>
        </Badge>
      </div>
      <div className="mt-5">
        <Text variant="h6"><Trans>Google Business Profile</Trans></Text>
        <Text variant="body-sm" className="mt-2 text-neutral-500">
          <Trans>Connect your listing to keep business details in sync and understand how customers find you on Search and Maps.</Trans>
        </Text>
      </div>
      <div className="mt-5 space-y-2 text-xs text-neutral-500">
        <div className="flex items-center gap-2">
          <Check className="size-3.5 text-emerald-500" />
          <Trans>Track calls and direction requests</Trans>
        </div>
        <div className="flex items-center gap-2">
          <Check className="size-3.5 text-emerald-500" />
          <Trans>See profile views and local searches</Trans>
        </div>
      </div>
      <div className="mt-auto pt-6">
        <Button className="w-full" disabled title="Google Business connection is coming soon">
          <Trans>Connect Google Business</Trans>
          <ExternalLink className="size-3.5" />
        </Button>
        <p className="mt-2 text-center text-[11px] text-neutral-400">
          <Trans>Connection setup is coming soon</Trans>
        </p>
      </div>
    </Surface>
  )
}
