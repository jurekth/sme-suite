import { createFileRoute } from '@tanstack/react-router'
import { SiteWrapper } from '@/components/site-wrapper'
import { Button } from '@/components/ui/button'
import { CalendarDateRangePicker } from '@/components/date-range-picker'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
    Download,
    Share2,
    ArrowUpRight,
    Users,
    Clock,
    MousePointerClick,
    Monitor,
    Eye
} from 'lucide-react'
import {
    Area,
    AreaChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
    CartesianGrid,
    PieChart,
    Pie,
    Cell
} from 'recharts'
import { useQuery } from '@tanstack/react-query'
import { orpc } from '@/utils/orpc'
import { useMemo, useState } from 'react'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"

const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6'];

export const Route = createFileRoute('/_authenticated/project/$projectId/analytics')({
    component: RouteComponent,
})

function RouteComponent() {
    const { projectId } = Route.useParams()
    const [timeRange, setTimeRange] = useState("7d")

    const { from, to, label } = useMemo(() => {
        const today = new Date();
        const startDate = new Date();
        let label = "Last 7 Days";

        if (timeRange === "30d") {
            startDate.setDate(today.getDate() - 30);
            label = "Last 30 Days";
        } else if (timeRange === "year") {
            startDate.setFullYear(today.getFullYear() - 1);
            label = "Last 1 Year";
        } else {
            // Default 7d
            startDate.setDate(today.getDate() - 7);
            label = "Last 7 Days";
        }

        return {
            from: startDate.toISOString(),
            to: today.toISOString(),
            label
        };
    }, [timeRange]);

    const { data, isLoading } = useQuery(orpc.analytics.getDashboardStats.queryOptions({
        input: {
            projectId,
            from,
            to
        }
    }))

    // Generate array of dates between from and to
    const dateArray = useMemo(() => {
        const dates = [];
        const currentDate = new Date(from);
        const endDate = new Date(to);

        let safety = 0;
        // Allow up to 400 iterations to cover a full year + buffer
        while (currentDate <= endDate && safety < 400) {
            dates.push(currentDate.toISOString().split('T')[0]);
            currentDate.setDate(currentDate.getDate() + 1);
            safety++;
        }
        return dates;
    }, [from, to]);

    if (isLoading) {
        return (
            <SiteWrapper title="Analytics">
                <div className="flex h-[50vh] items-center justify-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                </div>
            </SiteWrapper>
        )
    }

    const stats = data?.kpi || { visitors: 0, pageviews: 0, bounceRate: 0, avgDuration: 0, activeNow: 0 }

    // Fill in missing dates
    const trafficDataMap = new Map(data?.traffic.map(d => [d.date, d]));

    const trafficData = dateArray.map(dateStr => {
        const entry = trafficDataMap.get(dateStr);
        const [y, m, d] = dateStr.split('-').map(Number);
        const dateObj = new Date(y, m - 1, d);

        let dateLabel = '';
        if (timeRange === '7d') {
            dateLabel = dateObj.toLocaleDateString('en-US', { weekday: 'short' });
        } else if (timeRange === '30d') {
            dateLabel = dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        } else {
            // Year: show month name
            dateLabel = dateObj.toLocaleDateString('en-US', { month: 'short' });
        }

        return {
            date: dateLabel,
            visitors: entry?.visitors || 0,
            sessions: entry?.sessions || 0
        };
    });

    const sourcesData = data?.sources || []
    const pagesData = data?.pages || []
    const deviceData = data?.devices.map((d, i) => ({
        ...d,
        color: COLORS[i % COLORS.length]
    })) || []

    // Format duration
    const minutes = Math.floor(stats.avgDuration / 60);
    const seconds = Math.floor(stats.avgDuration % 60);
    const durationStr = `${minutes}m ${seconds}s`;

    return (
        <SiteWrapper title="Analytics">
            <div className="space-y-8 p-8 max-w-[1600px] mx-auto w-full">

                {/* --- Header --- */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h2 className="text-3xl font-bold tracking-tight flex items-center gap-3">
                            Analytics
                            <Badge variant="outline" className="border-green-200 bg-green-50 text-green-700 gap-1.5 px-2 py-0.5">
                                <span className="relative flex h-2 w-2">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                                    <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                                </span>
                                Live
                            </Badge>
                        </h2>
                        <p className="text-muted-foreground mt-1">
                            Performance metrics for {label.toLowerCase()}.
                        </p>
                    </div>

                    <div className="flex flex-col sm:flex-row items-center gap-3">
                        <Select value={timeRange} onValueChange={setTimeRange}>
                            <SelectTrigger className="w-[180px]">
                                <SelectValue placeholder="Select range" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="7d">Last 7 Days</SelectItem>
                                <SelectItem value="30d">Last 30 Days</SelectItem>
                                <SelectItem value="year">Last 1 Year</SelectItem>
                            </SelectContent>
                        </Select>
                        <div className="flex items-center gap-2 w-full sm:w-auto">
                            <Button variant="outline" size="icon">
                                <Share2 className="h-4 w-4" />
                            </Button>
                            <Button>
                                <Download className="mr-2 h-4 w-4" />
                                Export Report
                            </Button>
                        </div>
                    </div>
                </div>

                {/* --- 1. KPI Grid --- */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                    <KpiCard title="Total Visitors" value={stats.visitors.toLocaleString()} change="N/A" icon={Users} />
                    <KpiCard title="Total Page Views" value={stats.pageviews.toLocaleString()} change="N/A" icon={Eye} />
                    <KpiCard title="Avg. Session" value={durationStr} change="N/A" icon={Clock} />
                    <KpiCard title="Bounce Rate" value={`${(stats.bounceRate * 100).toFixed(1)}%`} change="N/A" icon={MousePointerClick} />
                    <KpiCard title="Active Now" value={stats.activeNow} change="" icon={Monitor} isLive />
                </div>

                {/* --- 2. Main Traffic Chart --- */}

                <Card>
                    <CardHeader>
                        <CardTitle>Traffic Overview</CardTitle>
                        <CardDescription>Comparing sessions vs unique visitors.</CardDescription>
                    </CardHeader>
                    <CardContent className="pl-0">
                        <div className="h-[350px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={trafficData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                                    <defs>
                                        <linearGradient id="colorVisitors" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                                            <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <XAxis
                                        dataKey="date"
                                        stroke="#888888"
                                        fontSize={12}
                                        tickLine={false}
                                        axisLine={false}
                                    />
                                    <YAxis
                                        stroke="#888888"
                                        fontSize={12}
                                        tickLine={false}
                                        axisLine={false}
                                        tickFormatter={(value) => `${value}`}
                                    />
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                                    <Tooltip
                                        contentStyle={{ backgroundColor: 'white', borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                    />
                                    <Area
                                        type="monotone"
                                        dataKey="visitors"
                                        stroke="#3b82f6"
                                        strokeWidth={3}
                                        fillOpacity={1}
                                        fill="url(#colorVisitors)"
                                    />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </CardContent>
                </Card>

                {/* --- 3. Split Details Section --- */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">

                    {/* Left: Top Sources */}
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <div>
                                <CardTitle>Top Sources</CardTitle>
                                <CardDescription>Traffic acquisition.</CardDescription>
                            </div>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            {sourcesData.map((source, i) => (
                                <div key={i} className="space-y-2">
                                    <div className="flex items-center justify-between text-sm">
                                        <span className="font-medium flex items-center gap-2">
                                            {source.name}
                                        </span>
                                        <span className="text-muted-foreground">{source.value.toLocaleString()} visits</span>
                                    </div>
                                    <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-primary rounded-full transition-all duration-500 ease-in-out"
                                            style={{ width: `${Math.min(100, (source.value / (sourcesData[0]?.value || 1)) * 100)}%` }}
                                        />
                                    </div>
                                </div>
                            ))}
                            {sourcesData.length === 0 && <div className="text-muted-foreground text-center py-4">No data yet</div>}
                        </CardContent>
                    </Card>

                    {/* Middle: Top Pages */}
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <div>
                                <CardTitle>Top Pages</CardTitle>
                                <CardDescription>Most visited content.</CardDescription>
                            </div>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            {pagesData.map((page, i) => (
                                <div key={i} className="space-y-2">
                                    <div className="flex items-center justify-between text-sm">
                                        <span className="font-medium flex items-center gap-2 truncate" title={page.name}>
                                            {page.name}
                                        </span>
                                        <span className="text-muted-foreground">{page.value.toLocaleString()} views</span>
                                    </div>
                                    <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-primary rounded-full transition-all duration-500 ease-in-out"
                                            style={{ width: `${Math.min(100, (page.value / (pagesData[0]?.value || 1)) * 100)}%` }}
                                        />
                                    </div>
                                </div>
                            ))}
                            {pagesData.length === 0 && <div className="text-muted-foreground text-center py-4">No data yet</div>}
                        </CardContent>
                    </Card>

                    {/* Right: Device Breakdown */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Device Usage</CardTitle>
                            <CardDescription>By platform type.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="h-[200px] w-full relative">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={deviceData}
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={60}
                                            outerRadius={80}
                                            paddingAngle={5}
                                            dataKey="value"
                                        >
                                            {deviceData.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={entry.color} strokeWidth={0} />
                                            ))}
                                        </Pie>
                                        <Tooltip />
                                    </PieChart>
                                </ResponsiveContainer>
                                {/* Centered Text for Donut */}
                                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                                    <span className="text-3xl font-bold">100%</span>
                                    <span className="text-xs text-muted-foreground uppercase">Total</span>
                                </div>
                            </div>

                            {/* Custom Legend */}
                            <div className="mt-6 space-y-3">
                                {deviceData.map((item, i) => (
                                    <div key={i} className="flex items-center justify-between text-sm">
                                        <div className="flex items-center gap-2">
                                            <div className="h-3 w-3 rounded-full" style={{ backgroundColor: item.color }} />
                                            <span>{item.name}</span>
                                        </div>
                                        <span className="font-medium">{item.value.toLocaleString()}</span>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </SiteWrapper>
    )
}

// --- Helper Component: KPI Card ---
interface KpiCardProps {
    title: string;
    value: string | number;
    change: string;
    icon: React.ComponentType<{ className?: string }>;
    trend?: "up" | "down";
    isLive?: boolean;
}

function KpiCard({ title, value, change, icon: Icon, trend = "up", isLive = false }: KpiCardProps) {
    const isPositive = trend === "up";
    return (
        <Card className="relative overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                    {title}
                </CardTitle>
                <Icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">{value}</div>
                <p className={`text-xs mt-1 flex items-center ${isLive ? 'text-green-600' : 'text-muted-foreground'}`}>
                    {!isLive && (
                        <span className={isPositive ? "text-green-600 mr-1" : "text-red-600 mr-1"}>
                            {change}
                        </span>
                    )}
                    {isLive ? "Live user count" : "from last month"}
                </p>
            </CardContent>
        </Card>
    )
}
