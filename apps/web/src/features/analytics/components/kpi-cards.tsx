import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowUpRight, ArrowDownRight, Users, MousePointerClick, Clock, Activity } from "lucide-react"
import { kpiData } from "../data/mock-data"

const icons = {
  "Total Visits": MousePointerClick,
  "Unique Visitors": Users,
  "Bounce Rate": Activity,
  "Avg. Session": Clock,
}

export function KPICards() {
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {kpiData.map((kpi) => {
        const Icon = icons[kpi.title as keyof typeof icons] || Activity
        const isPositive = kpi.change.startsWith("+")
        // For bounce rate, "down" (negative change) is usually good, but let's stick to green=up for now unless we want complex logic
        // Actually, let's make it simple: green if trend is 'up' and it's not bounce rate?
        // Let's just stick to green for positive change for now to be standard.
        const trendColor = isPositive ? "text-green-500" : "text-red-500"
        
        return (
            <Card key={kpi.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                {kpi.title}
                </CardTitle>
                <Icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">{kpi.value}</div>
                <p className="text-xs text-muted-foreground">
                <span className={`${trendColor} inline-flex items-center`}>
                    {isPositive ? <ArrowUpRight className="mr-1 h-4 w-4" /> : <ArrowDownRight className="mr-1 h-4 w-4" />}
                    {kpi.change}
                </span>{" "}
                {kpi.period}
                </p>
            </CardContent>
            </Card>
        )
      })}
    </div>
  )
}
