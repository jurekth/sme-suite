import { Text } from "@/components/ui/text"
import { DeltaBadge } from "./delta-badge"
import type { DeltaTone } from "../lib/constants"
import type { TrafficPoint } from "../lib/types"
import { Card } from "@/components/ui/card"
import { useId, useMemo } from "react"

const chartWidth = 100
const chartHeight = 65
const chartInsetX = 7
const chartTopPadding = 8
const chartBottom = chartHeight - 8

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value))
}

function formatPoint(value: number) {
  return value.toFixed(2)
}

function getSmoothPath(points: ReadonlyArray<readonly [number, number]>) {
  if (points.length === 0) return ""
  if (points.length === 1) {
    const [x, y] = points[0]!
    return `M ${formatPoint(x)} ${formatPoint(y)}`
  }

  const commands = [`M ${formatPoint(points[0]![0])} ${formatPoint(points[0]![1])}`]

  for (let index = 1; index < points.length; index += 1) {
    const [previousX, previousY] = points[index - 1]!
    const [x, y] = points[index]!
    const [beforeX, beforeY] = points[index - 2] ?? [previousX, previousY]
    const [afterX, afterY] = points[index + 1] ?? [x, y]
    const controlOneX = previousX + (x - beforeX) / 6
    const controlOneY = clamp(previousY + (y - beforeY) / 6, chartTopPadding, chartBottom)
    const controlTwoX = x - (afterX - previousX) / 6
    const controlTwoY = clamp(y - (afterY - previousY) / 6, chartTopPadding, chartBottom)

    commands.push(
      `C ${formatPoint(controlOneX)} ${formatPoint(controlOneY)}, ${formatPoint(controlTwoX)} ${formatPoint(controlTwoY)}, ${formatPoint(x)} ${formatPoint(y)}`,
    )
  }

  return commands.join(" ")
}

function getSparklinePath(
  data: TrafficPoint[],
  dataKey: keyof Pick<TrafficPoint, "sessions" | "visitors" | "bounceRate" | "avgDuration">,
) {
  if (data.length === 0) {
    return { linePath: "", areaPath: "" }
  }

  const values = data.map((point) => Math.max(0, Number(point[dataKey]) || 0))
  const maxValue = Math.max(...values, 1)
  const plotHeight = chartBottom - chartTopPadding
  const plotWidth = chartWidth - chartInsetX * 2
  const lastIndex = Math.max(values.length - 1, 1)
  const points = values.map((value, index) => {
    const x = chartInsetX + (index / lastIndex) * plotWidth
    const y = chartBottom - (value / maxValue) * plotHeight

    return [x, y] as const
  })
  const linePath = getSmoothPath(points)
  const firstPoint = points[0]!
  const lastPoint = points[points.length - 1]!
  const areaPath = `${linePath} L ${formatPoint(lastPoint[0])} ${chartBottom} L ${formatPoint(firstPoint[0])} ${chartBottom} Z`

  return { linePath, areaPath }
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
  dataKey: keyof Pick<TrafficPoint, "sessions" | "visitors" | "bounceRate" | "avgDuration">
}) {
  const gradientIdSeed = useId()
  const gradientId = `lineFill-${dataKey}-${gradientIdSeed.replace(/:/g, "")}`
  const chart = useMemo(() => getSparklinePath(data, dataKey), [data, dataKey])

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
        <svg
          className="h-full w-full"
          viewBox={`0 0 ${chartWidth} ${chartHeight}`}
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.28} />
              <stop offset="100%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          {chart.areaPath ? (
            <path d={chart.areaPath} fill={`url(#${gradientId})`} />
          ) : null}
          {chart.linePath ? (
            <path
              d={chart.linePath}
              fill="none"
              stroke={color}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              vectorEffect="non-scaling-stroke"
            />
          ) : null}
        </svg>

        <div
          className="
      pointer-events-none absolute inset-0 z-50
      bg-[linear-gradient(to_right,white,white_1.5%,transparent_7%,transparent_93%,white_98.5%,white),linear-gradient(to_bottom,white,white_3%,transparent_7%,transparent_90%,white_100%)]
    "
        />
      </div>
    </Card>
  )
}
