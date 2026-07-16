import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ResponsiveContainer, LineChart, Line } from "recharts"
import { Trans } from "@lingui/react/macro"

interface MetricCardProps {
  title: string
  value: string | number
  change?: string
  icon?: React.ComponentType<{ className?: string }>
  trend?: "up" | "down"
  isLive?: boolean
  data?: number[]
}

function MetricCard({
  title,
  value,
  change,
  icon: Icon,
  trend = "up",
  isLive = false,
  data,
}: MetricCardProps) {
  const isPositive = trend === "up"
  const chartData = data?.map((v, i) => ({ i, v })) ?? []
  const hasData = chartData.length > 1

  return (
    <Card className="relative overflow-hidden">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        {Icon && <Icon className="h-4 w-4 text-muted-foreground" />}
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-2">
          <div className="text-2xl font-bold">{value}</div>
          {hasData && (
            <div className="h-8 w-16 shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 2, right: 0, left: 0, bottom: 2 }}>
                  <Line
                    type="monotone"
                    dataKey="v"
                    stroke={isPositive ? "#22c55e" : "#ef4444"}
                    strokeWidth={1.5}
                    dot={false}
                    isAnimationActive={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
        <p
          className={`text-xs mt-1 flex items-center ${isLive ? "text-green-600" : "text-muted-foreground"}`}
        >
          {!isLive && change && (
            <span className={isPositive ? "text-green-600 mr-1" : "text-red-600 mr-1"}>
              {change}
            </span>
          )}
          {isLive ? <Trans>Live user count</Trans> : <Trans>from last month</Trans>}
        </p>
      </CardContent>
    </Card>
  )
}

export { MetricCard }
export type { MetricCardProps }