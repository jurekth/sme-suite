import { ChevronRight } from "lucide-react"

import { cn } from "@/lib/utils"

interface PerformanceScoreCardProps {
  className?: string
  score?: number
  label?: string
  description?: string
}

export function PerformanceScoreCard({
  className,
  score = 97,
  label = "Excellent",
  description = "Great work. Most of your visitors had an excellent experience.",
}: PerformanceScoreCardProps) {
  const normalizedScore = Math.max(0, Math.min(score, 100))
  const radius = 27
  const circumference = 2 * Math.PI * radius

  return (
    <div
      aria-label={`Experience score ${normalizedScore}. ${label}. ${description}`}
      className={cn(
        "relative h-[139px] w-[354px] overflow-hidden rounded-[16px] border border-[#e8eaed] bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_24px_rgba(15,23,42,0.03)]",
        className,
      )}
      style={{
        fontFamily:
          'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
        letterSpacing: 0,
      }}
    >
      <div className="absolute left-[16px] top-[20px] text-[16px] font-semibold leading-[20px] text-[#030712]">
        Experience Score
      </div>

      <div className="absolute right-[16px] top-[18px] flex h-[23px] w-[101px] items-center justify-center gap-[4px] rounded-full bg-[#f5f5f5] text-[12px] font-medium leading-none text-[#d5d6d8]">
        <span>Performance</span>
        <ChevronRight className="h-[12px] w-[12px]" strokeWidth={2.1} />
      </div>

      <div className="absolute left-[17px] top-[57px] h-[64px] w-[64px]">
        <svg
          aria-hidden="true"
          className="h-full w-full -rotate-90"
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
        <div className="absolute inset-0 flex items-center justify-center text-[20px] font-semibold leading-none text-[#111827]">
          {normalizedScore}
        </div>
      </div>

      <div className="absolute left-[97px] right-[16px] top-[63px]">
        <div className="text-[16px] font-semibold leading-[20px] text-[#030712]">
          {label}
        </div>
        <div className="mt-[3px] text-[14px] font-normal leading-[20px] text-[#8b94a3]">
          {description}
        </div>
      </div>
    </div>
  )
}
