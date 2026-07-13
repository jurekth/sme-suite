import { ChevronRight } from "lucide-react"

import { Card } from "@/components/ui/card"
import { Text } from "@/components/ui/text"
import { cn } from "@/lib/utils"
import { msg } from "@lingui/core/macro"
import { Trans, useLingui } from "@lingui/react/macro"

interface PerformanceScoreCardProps {
  className?: string
  score: number
}

export function PerformanceScoreCard({
  className,
  score,
}: PerformanceScoreCardProps) {
  const { t } = useLingui()
  const normalizedScore = Math.max(0, Math.min(score, 100))
  const copy = getExperienceScoreCopy(normalizedScore)
  const label = t(copy.label)
  const description = t(copy.description)
  const radius = 27
  const circumference = 2 * Math.PI * radius

  return (
    <Card
      aria-label={t`Experience score ${normalizedScore}. ${label}. ${description}`}
      className={cn(
        "min-h-0 w-full overflow-hidden",
        className,
      )}
      style={{
        fontFamily:
          'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
        letterSpacing: 0,
      }}
    >
      <div className="flex shrink-0 items-start justify-between">
        <Text
          variant="body"
          className="mt-[2px] text-[16px] font-semibold leading-[20px] tracking-[0] text-[#030712]"
        >
          <Trans>Performance Score</Trans>
        </Text>

        <div className="flex h-[23px] w-[101px] items-center justify-center gap-[4px] rounded-full bg-[#f5f5f5] text-[12px] font-medium leading-none text-[#d5d6d8]">
          <Text
            variant="body-xs"
            className="text-[12px] font-medium leading-none tracking-[0] text-[#d5d6d8]"
          >
            <Trans>Performance</Trans>
          </Text>
          <ChevronRight className="h-[12px] w-[12px]" strokeWidth={2.1} />
        </div>
      </div>

      <div className="flex min-h-0 flex-1 items-center gap-[16px]">
        <div className="grid h-[64px] w-[64px] shrink-0 place-items-center">
          <svg
            aria-hidden="true"
            className="col-start-1 row-start-1 h-full w-full -rotate-90"
            viewBox="0 0 64 64"
          >
            <circle
              cx="32"
              cy="32"
              fill="none"
              r={radius}
              stroke="#2fc65e"
              strokeDasharray={`${(circumference * normalizedScore) / 100} ${circumference}`}
              strokeLinecap="round"
              strokeWidth="7"
            />
          </svg>
          <Text
            variant="metric"
            className="col-start-1 row-start-1 text-[20px] font-semibold leading-none tracking-[0] text-[#111827]"
          >
            {normalizedScore}
          </Text>
        </div>

        <div className="min-w-0 pt-[6px]">
          <Text
            variant="body"
            className="text-[16px] font-semibold leading-[20px] tracking-[0] text-[#030712]"
          >
            {label}
          </Text>
          <Text
            variant="body-sm"
            className="mt-[3px] text-[14px] font-normal leading-[20px] tracking-[0] text-[#8b94a3]"
          >
            {description}
          </Text>
        </div>
      </div>
    </Card>
  )
}

function getExperienceScoreCopy(score: number) {
  if (score >= 90) {
    return {
      label: msg`Excellent`,
      description: msg`Great work. Most of your visitors had an excellent experience.`,
    }
  }

  if (score >= 75) {
    return {
      label: msg`Good`,
      description: msg`Most visitors are having a smooth experience on your site.`,
    }
  }

  if (score >= 50) {
    return {
      label: msg`Fair`,
      description: msg`Some visitors may be leaving before they find what they need.`,
    }
  }

  return {
    label: msg`Needs work`,
    description: msg`Many visitors may be struggling to stay engaged on your site.`,
  }
}
