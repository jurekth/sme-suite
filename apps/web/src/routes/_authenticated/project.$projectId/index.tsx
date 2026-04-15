import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle, 
  CardDescription,
  CardFooter
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import Loader from '@/components/loader'
import { SiteWrapper } from '@/components/site-wrapper'
import { useProject } from '@/hooks/use-project'
import { orpc } from '@/utils/orpc'
import { useQuery } from '@tanstack/react-query'
import { useMemo, useEffect, useState } from 'react'
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
} from 'recharts'
import { 
  FileText, 
  ArrowRight, 
  Activity, 
  Plus, 
  BarChart2, 
  Globe, 
  Users, 
  MousePointerClick, 
  CheckCircle2, 
  Circle,
  ExternalLink,
  Zap,
  Eye,
  Clock,
  Monitor
} from 'lucide-react'
import { env } from "@sme-suite/env/web"
import { useSettingsStore } from "@/features/settings/store"
import { UpgradeDialog } from "@/features/billing/upgrade-dialog"

// --- Helper Functions ---

function formatRelativeTime(date: Date | string | null | undefined): string {
  if (!date) return 'Never'
  const now = new Date()
  const then = new Date(date)
  const diffMs = now.getTime() - then.getTime()
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMs / 3600000)
  const diffDays = Math.floor(diffMs / 86400000)
  
  if (diffMins < 1) return 'Just now'
  if (diffMins < 60) return `${diffMins} min${diffMins > 1 ? 's' : ''} ago`
  if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`
  if (diffDays < 30) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`
  return then.toLocaleDateString()
}

function useBrandingVisited(projectId: string) {
  const [hasVisited, setHasVisited] = useState(false)
  
  useEffect(() => {
    const key = `branding_visited_${projectId}`
    const visited = localStorage.getItem(key) === 'true'
    setHasVisited(visited)
  }, [projectId])
  
  const markVisited = () => {
    const key = `branding_visited_${projectId}`
    localStorage.setItem(key, 'true')
    setHasVisited(true)
  }
  
  return { hasVisited, markVisited }
}

// --- Route Configuration ---

export const Route = createFileRoute('/_authenticated/project/$projectId/')({
  component: RouteComponent,
})

function RouteComponent() {
  const { projectId } = Route.useParams()
  const { data: project, isLoading, error } = useProject()
  const { hasVisited: hasVisitedBranding, markVisited: markBrandingVisited } = useBrandingVisited(projectId)
  const openSettings = useSettingsStore((state) => state.openSettings)

  // Fetch real analytics data for the last 7 days
  const { from, to } = useMemo(() => {
    const today = new Date()
    const startDate = new Date()
    startDate.setDate(today.getDate() - 7)
    return { 
      from: startDate.toISOString(), 
      to: today.toISOString()
    }
  }, [])

  const { data: analyticsData, isLoading: isAnalyticsLoading } = useQuery(
    orpc.analytics.getDashboardStats.queryOptions({ 
      input: { 
        projectId,
        from,
        to
      } 
    })
  )

  if (isLoading) return <div className="h-[80vh] flex items-center justify-center"><Loader /></div>
  if (error || !project) return <div className="p-8 text-center text-red-500">Error loading project</div>

  // Calculate real onboarding progress based on project state
  const onboardingSteps = [
    { id: 1, label: "Create your account", completed: true },
    { id: 2, label: "Generate your first site", completed: project.pages.length > 0 },
    { id: 3, label: "Customize your branding", completed: hasVisitedBranding },
    { id: 4, label: "Connect a custom domain", completed: !!project.subdomain },
    { id: 5, label: "Publish your site", completed: project.isPublished },
  ]
  
  const completedSteps = onboardingSteps.filter(s => s.completed).length
  const progressPercentage = (completedSteps / onboardingSteps.length) * 100

  // Get the most recently updated page
  const mostRecentPage = useMemo(() => {
    if (!project.pages || project.pages.length === 0) return null
    return project.pages.reduce((latest, page) => {
      if (!page.updatedAt) return latest
      if (!latest || !latest.updatedAt) return page
      return new Date(page.updatedAt) > new Date(latest.updatedAt) ? page : latest
    }, null as typeof project.pages[0] | null)
  }, [project.pages])

  // Format analytics data for the chart
  const trafficData = useMemo(() => {
    if (!analyticsData?.traffic) return []
    
    // Generate array of last 7 days
    const dates = []
    for (let i = 6; i >= 0; i--) {
      const d = new Date()
      d.setDate(d.getDate() - i)
      dates.push(d.toISOString().split('T')[0])
    }
    
    const dataMap = new Map(analyticsData.traffic.map(d => [d.date, d]))
    
    return dates.map(dateStr => {
      const entry = dataMap.get(dateStr)
      const dateObj = new Date(dateStr)
      const dayName = dateObj.toLocaleDateString('en-US', { weekday: 'short' })
      
      return {
        name: dayName,
        visits: entry?.visitors || 0,
        unique: entry?.visitors || 0
      }
    })
  }, [analyticsData])

  // Analytics stats
  const stats = analyticsData?.kpi || { 
    visitors: 0, 
    pageviews: 0, 
    bounceRate: 0, 
    avgDuration: 0, 
    activeNow: 0 
  }

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)
    return `${mins}m ${secs}s`
  }

  return (
    <SiteWrapper title="Overview">
      <div className="space-y-6 p-6 max-w-7xl mx-auto w-full animate-in fade-in duration-500">
        
        {/* --- Header Actions --- */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Welcome back!</h2>
            <p className="text-muted-foreground">Here's what's happening with <span className="font-medium text-foreground">{project.name || 'your site'}</span> today.</p>
          </div>
          <div className="flex gap-2">
            {project.isPublished && project.subdomain && (
              <Button asChild variant="secondary" className="h-9">
                <a href={`https://${project.subdomain}.${env.VITE_PUBLIC_DOMAIN}`} target="_blank" rel="noreferrer">
                  <ExternalLink className="mr-2 h-4 w-4" />
                  View Live Site
                </a>
              </Button>
            )}
            <Button asChild className="h-9">
              <Link to="/project/$projectId/pages" params={{ projectId }}>
                 Edit Website <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>

        {/* --- KPI Stats Row --- */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Visitors</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.visitors.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground mt-1">
                Last 7 days
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Pages</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{project.pages.length}</div>
              <p className="text-xs text-muted-foreground mt-1">
                {mostRecentPage?.updatedAt 
                  ? `Last updated ${formatRelativeTime(mostRecentPage.updatedAt)}`
                  : 'No updates yet'}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Avg. Session</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatDuration(stats.avgDuration)}</div>
              <p className="text-xs text-muted-foreground mt-1">
                Last 7 days
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Site Status</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {project.isPublished ? (
                <>
                  <div className="text-2xl font-bold text-green-600 flex items-center gap-2">
                    <span className="relative flex h-3 w-3">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
                    </span>
                    Live
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    {project.subdomain 
                      ? `Live at ${project.subdomain}.${env.VITE_PUBLIC_DOMAIN}`
                      : "Your site is online and reachable."}
                  </p>
                </>
              ) : (
                <>
                  <div className="text-2xl font-bold text-blue-600 flex items-center gap-2">
                    <Globe className="h-6 w-6" />
                    Private
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Site is in draft mode. Only you can see it.
                  </p>
                </>
              )}
            </CardContent>
          </Card>
        </div>

        {/* --- Main Content Grid --- */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
          
          {/* Main Chart (Visitors) */}
          <Card className="col-span-4 lg:col-span-4">
            <CardHeader>
              <CardTitle>Traffic Overview</CardTitle>
              <CardDescription>
                Your website visits over the last 7 days.
              </CardDescription>
            </CardHeader>
            <CardContent className="pl-2">
              <div className="h-[300px] w-full">
                {isAnalyticsLoading ? (
                  <div className="h-full flex items-center justify-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                  </div>
                ) : trafficData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={trafficData}>
                      <defs>
                        <linearGradient id="colorVisits" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#8884d8" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="#8884d8" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                      <XAxis 
                        dataKey="name" 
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
                      <Tooltip 
                          contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb' }}
                      />
                      <Area 
                        type="monotone" 
                        dataKey="visits" 
                        stroke="#8884d8" 
                        fillOpacity={1} 
                        fill="url(#colorVisits)" 
                        strokeWidth={2}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-muted-foreground">
                    No traffic data yet
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Getting Started / Onboarding Card */}
          <Card className="col-span-4 md:col-span-2 lg:col-span-3 flex flex-col py-0 gap-0 overflow-hidden">
  
            <CardHeader className="pt-6">
              <CardTitle className="flex items-center gap-2">
                <Zap className="h-4 w-4 text-yellow-500 fill-yellow-500" /> 
                Getting Started
              </CardTitle>
              <CardDescription>
                Complete these steps to launch your site.
              </CardDescription>
            </CardHeader>

            <CardContent className="flex-1 pb-6">
              <div className="mb-6 space-y-2">
                <div className="flex justify-between text-sm font-medium">
                    <span>Progress</span>
                    <span>{Math.round(progressPercentage)}%</span>
                </div>
                <Progress value={progressPercentage} className="h-2" />
              </div>

              <div className="space-y-4">
                {onboardingSteps.map((step) => (
                    <div key={step.id} className="flex items-center gap-3">
                        {step.completed ? (
                            <CheckCircle2 className="h-5 w-5 text-primary mt-0.5" />
                        ) : (
                            <Circle className="h-5 w-5 text-muted-foreground mt-0.5" />
                        )}
                        <div className={`space-y-1 ${step.completed ? 'opacity-50 line-through' : ''}`}>
                            <p className="text-sm font-medium leading-none">{step.label}</p>
                        </div>
                        {!step.completed && step.id === 3 && (
                             <Button 
                               size="sm" 
                               variant="secondary" 
                               className="ml-auto h-6 text-xs" 
                               asChild
                               onClick={markBrandingVisited}
                             >
                                <Link to="/project/$projectId/branding" params={{ projectId }}>
                                    Go
                                </Link>
                             </Button>
                        )}
                        {!step.completed && step.id === 4 && (
                             <Button
                               size="sm"
                               variant="secondary"
                               className="ml-auto h-6 text-xs"
                               onClick={() => openSettings(projectId)}
                             >
                                Go
                             </Button>
                        )}
                        {!step.completed && step.id === 5 && (
                             <Button
                               size="sm"
                               variant="secondary"
                               className="ml-auto h-6 text-xs"
                               onClick={() => openSettings(projectId)}
                             >
                                Go
                             </Button>
                        )}
                    </div>
                ))}
              </div>
            </CardContent>

            <CardFooter className="bg-muted/50 p-6 border-t">
                 <p className="text-xs text-muted-foreground">Need help? <a href="#" className="underline">Contact Support</a></p>
            </CardFooter>
          </Card>
        </div>

        {/* --- Bottom Row: Quick Actions & Leads --- */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
          
           {/* Recent Leads / Activity */}
           <Card className="col-span-4">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Recent Leads</CardTitle>
                <CardDescription>Latest interactions from your site visitors.</CardDescription>
              </div>
              <Button size="sm" variant="outline" asChild>
                <Link to="/project/$projectId/analytics" params={{ projectId }}>View All</Link>
              </Button>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Contact</TableHead>
                    <TableHead>Source</TableHead>
                    <TableHead className="text-right">Time</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                    <TableRow>
                        <TableCell colSpan={3} className="text-center h-24 text-muted-foreground">
                            Form submissions coming soon. Share your site to get started!
                        </TableCell>
                    </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>

           {/* Quick Actions / Upsell */}
           <Card className="col-span-4 lg:col-span-3 border-dashed bg-muted/20">
             <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
             </CardHeader>
             <CardContent className="grid gap-3">
                <Button variant="outline" className="justify-start h-12" asChild>
                    <Link to="/project/$projectId/pages" params={{ projectId }}>
                        <Plus className="mr-2 h-4 w-4 bg-primary text-primary-foreground rounded-full p-0.5" />
                        Create New Page
                    </Link>
                </Button>
                <UpgradeDialog
                  featureName="Custom domains"
                  onSubscribedClick={() => openSettings(projectId)}
                >
                  {({ onClick, disabled }) => (
                    <Button
                      variant="outline"
                      className="justify-start h-12"
                      onClick={onClick}
                      disabled={disabled}
                    >
                        <Globe className="mr-2 h-4 w-4" />
                        Connect Custom Domain
                    </Button>
                  )}
                </UpgradeDialog>
                <Button variant="outline" className="justify-start h-12" asChild>
                    <Link to="/project/$projectId/discoverability" params={{ projectId }}>
                        <BarChart2 className="mr-2 h-4 w-4" />
                        Configure SEO Settings
                    </Link>
                </Button>
             </CardContent>
           </Card>

        </div>
      </div>
    </SiteWrapper>
  )
}
