import { Text } from "@/components/ui/text"
import { DeltaBadge } from "./delta-badge"
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  YAxis,
} from "recharts"
import type { DeltaTone } from "../lib/constants"
import type { TrafficPoint } from "../lib/types"
import { Card } from "@/components/ui/card"

export function KpiCard({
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
    <Card className="relative h-42 overflow-hidden">
      <div className="flex flex-col gap-2">
        <Text variant={"subheading"}>{label}</Text>
        <div className="flex items-center justify-start gap-3">
          <Text variant={"metric"}>{value}</Text>
          <DeltaBadge tone={delta.tone}>{delta.label}</DeltaBadge>
        </div>
      </div>
      <div className="absolute bottom-[6px] left-0 h-[65px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 0, bottom: 0, left: 0 }}>
            <defs>
              <linearGradient id={`lineFill-${dataKey}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={color} stopOpacity={0.28} />
                <stop offset="100%" stopColor={color} stopOpacity={0} />
              </linearGradient>
            </defs>
            <YAxis
              hide
              dataKey={dataKey}
              domain={[0, (dataMax: number) => Math.max(dataMax, 1)]}
            />

            <Area
              type="monotone"
              dataKey={dataKey}
              baseValue={0}
              stroke={color}
              strokeWidth={1.5}
              fill={`url(#lineFill-${dataKey})`}
              dot={false}
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>

        <div
          className="
      pointer-events-none absolute inset-0 z-50
      bg-[linear-gradient(to_right,white,white_2%,transparent_11%,transparent_89%,white_98%,white),linear-gradient(to_bottom,white,white_3%,transparent_6%)]
    "
        />
      </div>
    </Card>
  )
}
