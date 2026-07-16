import { cardShadow } from "@f/analytics/lib/constants"
import { formatCompact } from "@f/analytics/lib/utils"
import { Trans, useLingui } from "@lingui/react/macro"
import { ScreenshotTooltip } from "./screenshot-tooltip"
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import type { NamedValue } from "../lib/types"

export function ChannelsPanel({ channels }: { channels: NamedValue[] }) {
  const { t } = useLingui()
  const chartData = channels.slice(0, 10)
  const maxChannelValue = Math.max(...chartData.map((channel) => channel.value), 0)
  const xAxisMax = maxChannelValue <= 30000 ? 30000 : Math.ceil(maxChannelValue / 1000) * 1000
  const xAxisTicks =
    xAxisMax === 30000
      ? [0, 8000, 15000, 23000, 30000]
      : [0, xAxisMax * 0.25, xAxisMax * 0.5, xAxisMax * 0.75, xAxisMax]

  return (
    <section
      className={`h-[360px] rounded-[13px] border border-[#e4e5e7] bg-white ${cardShadow}`}
    >
      <div className="px-[13px] pt-[15px]">
        <h3 className="text-[14px] font-semibold leading-none text-[#202126]">
          <Trans>Top channels</Trans>
        </h3>
        <p className="mt-[6px] text-[12px] leading-none text-[#747b85]">
          <Trans>Sessions by acquisition channel.</Trans>
        </p>
      </div>
      <div className="mt-[20px] h-[265px] px-[24px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            layout="vertical"
            margin={{ top: 0, right: 4, bottom: 10, left: 74 }}
            barCategoryGap={10}
            barSize={14}
          >
            <CartesianGrid horizontal={false} stroke="#e8e9eb" strokeWidth={1} />
            <XAxis
              type="number"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#737b86", fontSize: 9 }}
              tickFormatter={formatCompact}
              ticks={xAxisTicks}
              domain={[0, xAxisMax]}
            />
            <YAxis
              dataKey="name"
              type="category"
              axisLine={false}
              tickLine={false}
              width={80}
              tick={{ fill: "#6f7782", fontSize: 8.5 }}
            />
            <Tooltip content={<ScreenshotTooltip />} cursor={false} />
            <Bar
              dataKey="value"
              name={t`Sessions`}
              fill="#1089f3"
              radius={[0, 7, 7, 0]}
              isAnimationActive={false}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  )
}
