import { ChevronRight } from "lucide-react"

import { cn } from "@/lib/utils"

const defaultBars = [
  39, 34, 40, 36, 31, 37, 30, 35, 39, 37, 42, 79, 39, 36, 32, 29, 26, 23,
  29, 27, 23, 18, 14, 17, 20, 31, 37, 35, 31, 26, 24, 21,
]

const defaultBarColors = [
  "#9b96f6",
  "#8c86f3",
  "#aaa6fa",
  "#958ff5",
  "#bbb8fb",
  "#948ef4",
  "#aaa6fa",
  "#9993f6",
  "#908af4",
  "#a7a2fa",
  "#9690f5",
  "#857df1",
  "#a09afa",
  "#aaa5fb",
  "#b9b6fc",
  "#c2c0fd",
  "#cccafe",
  "#d6d5ff",
  "#b6b2fb",
  "#c2bffd",
  "#cdcbfe",
  "#d8d7ff",
  "#dfdfff",
  "#d5d4ff",
  "#c4c0fd",
  "#aaa5fa",
  "#9993f6",
  "#a9a4fa",
  "#bab7fc",
  "#c8c6fd",
  "#d2d0fe",
  "#d8d7ff",
]

interface RealtimeVisitorsCardProps {
  className?: string
  count?: number
  windowLabel?: string
  modeLabel?: string
  bars?: number[]
}

export function RealtimeVisitorsCard({
  className,
  count = 152,
  windowLabel = "last 30m",
  modeLabel = "Realtime",
  bars = defaultBars,
}: RealtimeVisitorsCardProps) {
  return (
    <section
      aria-label={`${count} people in the ${windowLabel}`}
      className={cn(
        "relative h-[136px] w-[354px] overflow-hidden rounded-[18px] border border-[#eef0f3] bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03),0_8px_24px_rgba(15,23,42,0.05)]",
        className,
      )}
      style={{
        fontFamily:
          'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
        letterSpacing: 0,
      }}
    >
      <div className="absolute left-[17px] top-[19px] flex items-baseline gap-[4px] text-[16px] font-semibold leading-[20px] tracking-[0]">
        <span className="text-[#020617]">{count.toLocaleString()} people</span>
        <span className="text-[#9aa0a8]">in the {windowLabel}</span>
      </div>

      <button
        className="absolute right-[15px] top-[16px] flex h-[26px] items-center gap-[3px] rounded-full bg-[#f7f7f8] px-[10px] text-[12px] font-semibold leading-none text-[#3f3f45]"
        type="button"
      >
        {modeLabel}
        <ChevronRight className="h-[13px] w-[13px] text-[#6f737a]" strokeWidth={2.5} />
      </button>

      <div className="absolute bottom-0 left-[17px] right-[17px] flex h-[80px] items-end gap-[3px]">
        {bars.map((height, index) => (
          <div
            aria-hidden="true"
            className="min-w-0 flex-1 rounded-t-[4px]"
            key={`${height}-${index}`}
            style={{
              height,
              backgroundColor:
                defaultBarColors[index % defaultBarColors.length],
            }}
          />
        ))}
      </div>
    </section>
  )
}
