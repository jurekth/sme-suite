import { Text } from "@/components/ui/text"
import { DeltaBadge } from "./delta-badge"
import { Area, AreaChart, Line, ResponsiveContainer, Tooltip, XAxis } from "recharts"
import type { DeltaTone } from "../lib/constants"
import type { TrafficPoint } from "../lib/types"
import { formatDuration } from "../lib/utils"
import { Card } from "@/components/ui/card"

type KpiDataKey = keyof Pick<
  TrafficPoint,
  "sessions" | "visitors" | "bounceRate" | "avgDuration"
>

function formatKpiChartValue(value: number, dataKey: KpiDataKey) {
  if (dataKey === "bounceRate") {
    return `${(value * 100).toFixed(1)}%`
  }

  if (dataKey === "avgDuration") {
    return formatDuration(value)
  }

  return value.toLocaleString()
}

function KpiChartTooltip({
  active,
  payload,
  label,
  dataKey,
}: {
  active?: boolean
  payload?: Array<{ value?: number | string | null }>
  label?: string | number
  dataKey: KpiDataKey
}) {
  if (!active || !payload?.length || payload[0]?.value == null) return null

  const value = Number(payload[0]?.value ?? 0)

  return (
    <div className="rounded-md border border-neutral-200 bg-white px-2.5 py-1.5 text-xs shadow-lg">
      <p className="font-medium text-neutral-900">{label}</p>
      <p className="mt-0.5 font-mono tabular-nums text-neutral-600">
        {formatKpiChartValue(value, dataKey)}
      </p>
    </div>
  )
}

function prepareKpiChartData(data: TrafficPoint[], dataKey: KpiDataKey) {
  const firstDataPoint = data.findIndex(
    (point) =>
      point.sessions !== 0 ||
      point.visitors !== 0 ||
      point.bounceRate !== 0 ||
      point.avgDuration !== 0,
  )
  const hasData = firstDataPoint !== -1

  return {
    hasData,
    chartData: data.map((point, index) => ({
      ...point,
      chartValue: hasData && index >= firstDataPoint ? point[dataKey] : null,
      emptyValue:
        hasData && firstDataPoint > 0 && index <= firstDataPoint ? 0 : null,
    })),
  }
}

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
  dataKey: KpiDataKey
}) {
  const { chartData, hasData } = prepareKpiChartData(data, dataKey)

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
        {hasData ? (
          <>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={chartData}
                margin={{ top: 8, right: 0, bottom: 2, left: 0 }}
              >
                <defs>
                  <linearGradient
                    id={`lineFill-${dataKey}`}
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="0%" stopColor={color} stopOpacity={0.28} />
                    <stop offset="100%" stopColor={color} stopOpacity={0} />
                  </linearGradient>
                </defs>

                <XAxis dataKey="label" hide />
                <Tooltip
                  content={<KpiChartTooltip dataKey={dataKey} />}
                  cursor={{ stroke: color, strokeOpacity: 0.25 }}
                  wrapperStyle={{ zIndex: 60 }}
                />

                <Line
                  type="linear"
                  dataKey="emptyValue"
                  stroke="#d7d9dd"
                  strokeWidth={1.5}
                  dot={false}
                  isAnimationActive={false}
                  tooltipType="none"
                />
                <Area
                  type="monotone"
                  dataKey="chartValue"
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
      bg-[linear-gradient(to_right,white,white_2%,transparent_11%,transparent_89%,white_98%,white),linear-gradient(to_bottom,white,white_3%,transparent_6%,transparent_94%,white)]
    "
            />
          </>
        ) : (
          <div
            data-testid="kpi-no-data"
            className="flex h-full items-center justify-center text-xs font-medium text-neutral-400"
          >
            No data
          </div>
        )}
      </div>
    </Card>
  )
}
