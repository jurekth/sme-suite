import { ChevronRight } from "lucide-react"

import { cn } from "@/lib/utils"
import { Card } from "@/components/ui/card"

interface ActivitySlot {
  slot: number
  sessions: number
}

interface ActivityByHourCardProps {
  className?: string
  activity?: ActivitySlot[]
  rangeLabel?: string
  slotSizeMinutes?: number
}

const defaultActivity = Array.from({ length: 24 }, (_, hour) => {
  const morningPeak = Math.exp(-Math.pow((hour - 10) / 3.3, 2)) * 850
  const eveningPeak = Math.exp(-Math.pow((hour - 19) / 3.8, 2)) * 640
  const overnight = hour < 5 ? 110 : 0

  return {
    hour,
    sessions: Math.round(130 + morningPeak + eveningPeak + overnight),
  }
})

export function ActivityByHourCard({
  className,
  activity,
  rangeLabel = "30D",
  slotSizeMinutes = 15,
}: ActivityByHourCardProps) {
  const hourlyActivity =
    activity === undefined
      ? defaultActivity
      : getHourlyActivity(activity, slotSizeMinutes)
  const maxSessions = Math.max(
    ...hourlyActivity.map((entry) => entry.sessions),
    0,
  )
  const hasActivity = maxSessions > 0
  const peak = hourlyActivity.reduce(
    (currentPeak, entry) =>
      entry.sessions > currentPeak.sessions ? entry : currentPeak,
    hourlyActivity[0] ?? { hour: 0, sessions: 0 },
  )
  const peakLabel = hasActivity ? formatHour(peak.hour) : "No activity"

  return (
    <Card
      aria-label={`Daily activity by hour for ${rangeLabel}`}
      className={cn(
        "relative h-[156px] w-[354px] overflow-hidden ",
        className,
      )}
      style={{
        fontFamily:
          'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
        letterSpacing: 0,
      }}
    >
      <div className="absolute left-[17px] top-[18px]">
        <div className="flex items-baseline gap-[4px] text-[16px] font-semibold leading-[20px] tracking-[0]">
          <span className="text-[#020617]">{peakLabel}</span>
          <span className="text-[#9aa0a8]">
            {hasActivity ? "is busiest" : "yet"}
          </span>
        </div>
        <div className="mt-[4px] text-[11px] font-medium leading-none text-[#9aa0a8]">
          {hasActivity
            ? `${peak.sessions.toLocaleString()} sessions from ${formatHourRange(peak.hour)}`
            : "0-24h combined daily activity"}
        </div>
      </div>



      <div className="absolute bottom-[24px] left-[17px] right-[17px] top-[69px] flex items-end gap-[3px]">
        {hourlyActivity.map(({ hour, sessions }) => {
          const intensity = hasActivity ? sessions / maxSessions : 0
          const height = hasActivity ? Math.max(8, intensity * 100) : 8

          return (
            <div
              aria-label={`${formatHourRange(hour)}: ${sessions.toLocaleString()} sessions`}
              className="min-w-0 flex-1 rounded-t-[4px]"
              key={hour}
              style={{
                backgroundColor: "var(--primary)",
                height: `${height}%`,
                opacity: hasActivity ? 0.24 + intensity * 0.76 : 0.18,
              }}
              title={`${formatHourRange(hour)}: ${sessions.toLocaleString()} sessions`}
            />
          )
        })}
      </div>

      <div className="absolute bottom-[7px] left-[17px] right-[17px] flex justify-between text-[10px] font-semibold leading-none text-[#b4b8c0]">
        <span>0</span>
        <span>6</span>
        <span>12</span>
        <span>18</span>
        <span>24h</span>
      </div>
    </Card>
  )
}

export const RealtimeVisitorsCard = ActivityByHourCard

function getHourlyActivity(
  activity: ActivitySlot[],
  slotSizeMinutes: number,
) {
  const hours = Array.from({ length: 24 }, (_, hour) => ({
    hour,
    sessions: 0,
  }))

  for (const entry of activity) {
    const hour = Math.floor((entry.slot * slotSizeMinutes) / 60)

    if (Number.isFinite(hour) && hour >= 0 && hour < 24) {
      hours[hour]!.sessions += entry.sessions
    }
  }

  return hours
}

function formatHour(hour: number) {
  return `${String(hour).padStart(2, "0")}:00`
}

function formatHourRange(hour: number) {
  const nextHour = hour + 1
  const end = nextHour === 24 ? "24:00" : formatHour(nextHour)

  return `${formatHour(hour)}-${end}`
}
