import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Surface } from "@/components/ui/surface"
import { Text } from "@/components/ui/text"
import { Trans, useLingui } from "@lingui/react/macro"
import {
  Claude,
  Gemini,
  OpenaiChatgpt,
  Perplexity,
  Yelp,
} from "@thesvg/react"
import {
  Accessibility,
  ChartNoAxesColumnIncreasing,
  ChevronDown,
  ChevronRight,
  CircleCheck,
  CircleDashed,
  FileText,
  Gauge,
  Globe2,
  Heading1,
  Image,
  Info,
  Lightbulb,
  MapPin,
  Network,
  Search,
  Smartphone,
} from "lucide-react"
import type { ComponentType } from "react"
import { useState } from "react"

type BrandIcon = ComponentType<{
  className?: string
  height?: number
  width?: number
}>

interface AiPlatform {
  name: string
  icon: BrandIcon
  rank: number
  mentions: number
  sentiment: string
}

const AI_PLATFORMS: AiPlatform[] = [
  {
    name: "ChatGPT",
    icon: OpenaiChatgpt,
    rank: 8,
    mentions: 3,
    sentiment: "Positive",
  },
  { name: "Gemini", icon: Gemini, rank: 12, mentions: 2, sentiment: "Neutral" },
  { name: "Claude", icon: Claude, rank: 15, mentions: 1, sentiment: "Positive" },
  {
    name: "Perplexity",
    icon: Perplexity,
    rank: 6,
    mentions: 4,
    sentiment: "Positive",
  },
  { name: "Grok", icon: GrokMark, rank: 19, mentions: 1, sentiment: "Neutral" },
]

export function DiscoverabilityScreen() {
  const { t } = useLingui()

  const setupItems = [
    { label: t`Publish your website`, complete: true },
    { label: t`Create or connect your Google Business Profile`, complete: false, action: true },
    { label: t`Get your first review`, complete: false },
    { label: t`List your business on 2+ directories`, complete: false },
  ]

  const directories = [
    { name: "Google Business Profile", icon: GoogleMark },
    { name: "Yelp", icon: Yelp },
    { name: "Facebook", icon: FacebookMark },
  ]

  const seoItems = [
    {
      label: t`LLM readability`,
      description: t`AI tools can understand and crawl your website`,
      icon: Network,
    },
    {
      label: t`Website indexable`,
      description: t`Your website can be indexed by search engines like Google`,
      icon: Globe2,
    },
    {
      label: t`Mobile responsiveness`,
      description: t`Your site is optimized for mobile screens`,
      icon: Smartphone,
    },
    {
      label: t`H1 tags`,
      description: t`Your pages use clear primary heading tags`,
      icon: Heading1,
    },
    {
      label: t`Image alt text`,
      description: t`Your images have descriptive alternative text`,
      icon: Image,
    },
    {
      label: t`Page titles`,
      description: t`Your pages have unique and descriptive titles`,
      icon: FileText,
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
        <div className="mb-[17px]">
          <Text variant="h5" className="font-semibold text-neutral-600">
            <Trans>See how easily customers can find your business.</Trans>
          </Text>
        </div>

        <div className="grid grid-cols-1 gap-3 lg:grid-cols-[minmax(0,2fr)_minmax(300px,1fr)] lg:items-start">
          <div className="flex min-w-0 flex-col gap-3">
            <VisibilityScoreCard />
            <AiRankingsCard />
            <Surface className="p-card">
              <SectionTitle icon={Globe2}><Trans>Top directories</Trans></SectionTitle>
              <div className="mt-4 divide-y divide-[#eef0f3]">
                {directories.map(({ name, icon: Icon }) => (
                  <div key={name} className="flex items-center gap-3 px-2 py-3 first:pt-0 last:pb-0">
                    <Icon className="size-5 shrink-0" width={20} height={20} />
                    <Text variant="heading-sm" className="min-w-0 flex-1 truncate text-neutral-900">
                      {name}
                    </Text>
                    <Badge
                      variant="secondary"
                      className="h-5 px-2 text-[10px] text-neutral-600"
                    >
                      <Trans>Not listed</Trans>
                    </Badge>
                  </div>
                ))}
              </div>
            </Surface>
          </div>

          <div className="flex min-w-0 flex-col gap-3">
            <Surface className="p-card">
              <SectionTitle icon={Lightbulb}><Trans>Improve your visibility</Trans></SectionTitle>
              <div className="mt-4 divide-y divide-[#eef0f3]">
                {setupItems.map((item) => (
                  <div
                    key={item.label}
                    className="flex min-h-12 items-center gap-3 px-2 py-3 transition-colors hover:bg-muted/40"
                  >
                    {item.complete ? (
                      <CircleCheck className="size-4 shrink-0 text-neutral-500" />
                    ) : (
                      <CircleDashed className="size-5 shrink-0 text-neutral-300" />
                    )}
                    <Text
                      variant="heading-sm"
                      className={`min-w-0 flex-1 text-neutral-900 ${item.complete ? "font-normal text-neutral-500 line-through" : ""}`}
                    >
                      {item.label}
                    </Text>
                    {item.action && <ChevronRight className="size-4 shrink-0 text-neutral-500" />}
                  </div>
                ))}
              </div>
            </Surface>

            <GoogleBusinessCard />

            <Surface className="p-card">
              <SectionTitle icon={Globe2}><Trans>SEO</Trans></SectionTitle>
              <div className="mt-4 divide-y divide-[#eef0f3]">
                {seoItems.map(({ label, description, icon: Icon }, index) => (
                  <div key={label} className="flex items-start gap-3 px-2 py-3 first:pt-0 last:pb-0">
                    <span className="mt-1.5 size-2 shrink-0 rounded-full bg-emerald-600/70" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <Icon className="size-3.5 shrink-0 text-neutral-400" />
                        <Text variant="heading-sm" className="text-neutral-950">{label}</Text>
                      </div>
                      <Text variant="body-sm" className="mt-0.5 leading-5 text-neutral-500">
                        {description}
                      </Text>
                    </div>
                    {index === 0 && <ChevronRight className="mt-2 size-4 shrink-0 text-neutral-400" />}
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

function SectionTitle({
  children,
  icon: Icon,
}: {
  children: React.ReactNode
  icon: ComponentType<{ className?: string }>
}) {
  return (
    <div className="flex items-center gap-2.5">
      <Icon className="size-4 text-neutral-500" />
      <Text variant="subheading">{children}</Text>
    </div>
  )
}

function VisibilityScoreCard() {
  const { t } = useLingui()
  const score = 10
  const technicalMetrics = [
    { label: t`PageSpeed`, value: 92, icon: Gauge },
    { label: t`Google SEO`, value: 88, icon: Search },
    { label: t`Accessibility`, value: 96, icon: Accessibility },
  ]

  return (
    <Surface className="overflow-hidden">
      <div className="p-card pb-0">
        <SectionTitle icon={ChartNoAxesColumnIncreasing}>
          <Trans>Visibility score</Trans>
        </SectionTitle>
      </div>

      <div className="flex min-h-60 items-center justify-center px-6 py-4">
        <div className="relative h-48 w-64 max-w-full">
          <svg className="h-full w-full" viewBox="0 0 260 190" aria-hidden="true">
            <path
              d="M 43 148 A 91 91 0 1 1 217 148"
              fill="none"
              pathLength="100"
              stroke="#eef0f3"
              strokeLinecap="round"
              strokeWidth="14"
            />
            <path
              d="M 43 148 A 91 91 0 1 1 217 148"
              fill="none"
              pathLength="100"
              stroke="var(--destructive)"
              strokeDasharray={`${score} 100`}
              strokeLinecap="round"
              strokeWidth="14"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center pt-9">
            <span className="text-destructive text-6xl font-semibold tracking-tight">{score}</span>
            <span className="text-2xl font-medium text-neutral-600">/100</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 border-t border-[#eef0f3] px-card sm:grid-cols-3 sm:divide-x sm:divide-[#eef0f3]">
        {technicalMetrics.map(({ label, value, icon: Icon }) => (
          <div key={label} className="flex items-center gap-2 px-3 py-3">
            <Icon className="size-4 shrink-0 text-neutral-500" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[11px] text-neutral-500">{label}</p>
              <p className="text-sm font-semibold text-neutral-900">{value}<span className="font-normal text-neutral-400">/100</span></p>
            </div>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-2 border-t border-[#eef0f3] px-card py-3 text-xs text-neutral-500">
        <Info className="size-3.5 shrink-0" />
        <Trans>Tracks business visibility across AI tools and Google.</Trans>
        <span className="underline underline-offset-2"><Trans>Learn more</Trans></span>
      </div>
    </Surface>
  )
}

function AiRankingsCard() {
  const { t } = useLingui()
  const [expandedPlatform, setExpandedPlatform] = useState("ChatGPT")

  return (
    <Surface className="p-card">
      <SectionTitle icon={ChartNoAxesColumnIncreasing}>
        <Trans>AI visibility rankings</Trans>
      </SectionTitle>

      <div className="mt-4 divide-y divide-[#eef0f3]">
        {AI_PLATFORMS.map((platform) => {
          const Icon = platform.icon
          const expanded = expandedPlatform === platform.name

          return (
            <div key={platform.name}>
              <button
                type="button"
                aria-expanded={expanded}
                onClick={() => setExpandedPlatform(expanded ? "" : platform.name)}
                className={`flex w-full items-center gap-3 px-2 py-3 text-left transition-colors hover:bg-muted/40 ${expanded ? "bg-muted/30" : ""}`}
              >
                <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-layer-2">
                  <Icon className="size-5" width={20} height={20} />
                </span>
                <Text variant="heading-sm" className="flex-1 text-neutral-950">{platform.name}</Text>
                <span className="text-xs font-medium text-neutral-500">#{platform.rank}</span>
                <ChevronDown
                  className={`size-4 text-neutral-500 transition-transform ${expanded ? "rotate-180" : ""}`}
                />
              </button>

              {expanded && (
                <div className="grid grid-cols-1 gap-2 border-t border-[#eef0f3] bg-muted/30 px-4 py-4 sm:grid-cols-3">
                  <RankingMetric label={t`Recommendation rank`} value={`#${platform.rank}`} />
                  <RankingMetric label={t`Brand mentions`} value={platform.mentions.toString()} />
                  <RankingMetric label={t`Sentiment`} value={platform.sentiment} positive />
                  <div className="rounded-lg bg-white px-3 py-2 sm:col-span-3">
                    <p className="text-xs leading-5 text-neutral-500">
                      <Trans>Your business appears in sample recommendations for “website help near me.”</Trans>
                    </p>
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>

      <div className="mt-3">
        <span className="text-xs text-neutral-500">
          <Trans>See AI ranking insights</Trans>
        </span>
      </div>
    </Surface>
  )
}

function RankingMetric({
  label,
  value,
  positive = false,
}: {
  label: string
  value: string
  positive?: boolean
}) {
  return (
    <div className="rounded-lg bg-white px-3 py-2.5">
      <p className="text-[11px] text-neutral-400">{label}</p>
      <p className={`mt-0.5 text-sm font-semibold ${positive ? "text-emerald-600" : "text-neutral-900"}`}>
        {value}
      </p>
    </div>
  )
}

function GoogleBusinessCard() {
  return (
    <Surface className="overflow-hidden">
      <div className="p-card">
        <div className="flex items-center gap-2.5">
          <GoogleMark className="size-4 text-blue-500" width={16} height={16} />
          <Text variant="heading-sm" className="text-neutral-600">
            <Trans>Google Business Profile</Trans>
          </Text>
        </div>

        <div className="flex min-h-64 flex-col items-center justify-center px-4 py-8 text-center">
          <div className="relative mb-5 grid size-14 place-items-center rounded-full bg-layer-2 text-neutral-600">
            <MapPin className="size-6" />
            <span className="absolute -bottom-1 -left-2 text-lg">✦</span>
          </div>
          <Text variant="h6" className="text-neutral-950">
            <Trans>Set up your Google Business Profile</Trans>
          </Text>
          <Text variant="body-sm" className="mt-2 max-w-72 leading-5 text-neutral-500">
            <Trans>Get discovered more easily on search and AI with a Google Business Profile.</Trans>
          </Text>
        </div>
      </div>

      <div className="border-t border-[#eef0f3] bg-muted/30 px-4 py-3">
        <Button variant="outline" size="sm" disabled>
          <GoogleMark className="size-3.5 text-blue-500" width={14} height={14} />
          <Trans>Continue with Google</Trans>
        </Button>
        <p className="mt-1.5 text-[10px] text-neutral-400"><Trans>Connection coming soon</Trans></p>
      </div>
    </Surface>
  )
}

function GoogleMark({
  className,
  width,
  height,
}: {
  className?: string
  width?: number
  height?: number
}) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      width={width}
      height={height}
      viewBox="0 0 24 24"
      fill="currentColor"
    >
      <path d="M12.48 10.92v3.28h4.66c-.3 1.5-1.8 4.4-4.66 4.4a6.6 6.6 0 0 1 0-13.2c1.62 0 2.71.69 3.33 1.29l2.27-2.2A9.73 9.73 0 0 0 12.48 2a10 10 0 1 0 0 20c5.78 0 9.6-4.06 9.6-9.78 0-.66-.07-1.16-.16-1.66h-9.44v.36Z" />
    </svg>
  )
}

function FacebookMark({
  className,
  width,
  height,
}: {
  className?: string
  width?: number
  height?: number
}) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      width={width}
      height={height}
      viewBox="0 0 24 24"
      fill="currentColor"
    >
      <path d="M13.5 8H16l.5-3h-3c-3 0-4.5 1.8-4.5 4.7V12H6v3h3v7h3.5v-7h3l.5-3h-3.5v-2c0-1.3.4-2 1-2Z" />
    </svg>
  )
}

function GrokMark({
  className,
  width,
  height,
}: {
  className?: string
  width?: number
  height?: number
}) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      width={width}
      height={height}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
    >
      <path d="m5 5 14 14M19 5 5 19" />
    </svg>
  )
}
