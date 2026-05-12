import { cardShadow, deviceColors } from "@f/analytics/lib/constants"
import { formatCompact, formatDeviceName, sum } from "@f/analytics/lib/utils"
import { ScreenshotTooltip } from "./screenshot-tooltip"
import {
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  Cell,
} from "recharts"
import { Surface } from "@/components/ui/surface"
import type { NamedValue } from "../lib/types"

export function DevicePanel({
  devices,
  totalSessions,
}: {
  devices: NamedValue[]
  totalSessions: number
}) {
  const total = sum(devices.map((device) => device.value))
  const displayTotal = total || totalSessions

  return (
    <Surface className={`h-[360px]`}>
      <div className="px-[13px] pt-[15px]">
        <h3 className="text-[14px] font-semibold leading-none text-[#202126]">
          Traffic by device
        </h3>
        <p className="mt-[6px] text-[12px] leading-none text-[#747b85]">
          How visitors are reaching your site.
        </p>
      </div>
      <div className="relative mx-auto mt-[24px] h-[160px] w-[160px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={devices}
              dataKey="value"
              cx="50%"
              cy="50%"
              outerRadius={80}
              paddingAngle={0}
              startAngle={88}
              endAngle={-272}
              isAnimationActive={false}
            >
              {devices.map((device) => (
                <Cell key={device.name} fill={device.color} stroke={device.color} />
              ))}
            </Pie>
            <Tooltip content={<ScreenshotTooltip />} />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="mx-auto mt-[24px] w-[193px] space-y-[11px]">
        {devices.slice(0, 5).map((device) => {
          const percent = total > 0 ? Math.round((device.value / total) * 100) : 0

          return (
            <div
              key={device.name}
              className="grid grid-cols-[12px_1fr_54px_37px] items-center gap-[8px] text-[11px] leading-none"
            >
              <span
                className="h-[10px] w-[10px] rounded-full"
                style={{ backgroundColor: device.color }}
              />
              <span className="font-medium text-[#202126]">{device.name}</span>
              <span className="text-right font-bold text-[#202126]">
                {formatCompact(device.value)}
              </span>
              <span className="text-right text-[#747b85]">{percent}%</span>
            </div>
          )
        })}
      </div>
    </Surface>
  )
}
