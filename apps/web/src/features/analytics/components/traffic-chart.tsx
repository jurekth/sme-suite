import type { TrafficPoint } from "../lib/types"
import { formatCompact } from "../lib/utils"
import { useLingui } from "@lingui/react/macro"
import { ScreenshotTooltip } from "./screenshot-tooltip"
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"

export function TrafficChart({ data }: { data: TrafficPoint[] }) {
  const { t } = useLingui()
  return (
    <ResponsiveContainer width="100%" aspect={3.5}>
      <LineChart data={data} margin={{ top: 2, right: 2, bottom: 0, left: -16 }}>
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
        <Tooltip content={<ScreenshotTooltip />} cursor={{ stroke: "#d7d9dd" }} />
        <Line
          name={t`Sessions`}
          type="monotone"
          dataKey="sessions"
          stroke="#096fe8"
          strokeWidth={2}
          dot={false}
          isAnimationActive={false}
        />
        <Line
          name={t`Users`}
          type="monotone"
          dataKey="visitors"
          stroke="#3ba1ff"
          strokeWidth={2}
          dot={false}
          isAnimationActive={false}
        />
      </LineChart>
    </ResponsiveContainer>
  )
}
