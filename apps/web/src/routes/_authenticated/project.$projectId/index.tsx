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
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar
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
  AlertTriangle
} from 'lucide-react'

// --- Dummy Data Constants ---

const MOCK_TRAFFIC_DATA = [
  { name: 'Mon', visits: 400, unique: 240 },
  { name: 'Tue', visits: 300, unique: 139 },
  { name: 'Wed', visits: 200, unique: 980 },
  { name: 'Thu', visits: 278, unique: 390 },
  { name: 'Fri', visits: 189, unique: 480 },
  { name: 'Sat', visits: 239, unique: 380 },
  { name: 'Sun', visits: 349, unique: 430 },
]

const MOCK_LEADS = [
  { email: "alice@example.com", source: "Contact Form", date: "2 mins ago" },
  { email: "business@corp.com", source: "Newsletter", date: "4 hours ago" },
  { email: "john.d@gmail.com", source: "Booking", date: "1 day ago" },
]

const ONBOARDING_STEPS = [
  { id: 1, label: "Create your account", completed: true },
  { id: 2, label: "Generate your first site", completed: true },
  { id: 3, label: "Customize your branding", completed: false },
  { id: 4, label: "Connect a custom domain", completed: false },
  { id: 5, label: "Publish your site", completed: false },
]

// --- Route Configuration ---

export const Route = createFileRoute('/_authenticated/project/$projectId/')({
  component: RouteComponent,
})

function RouteComponent() {
  const { projectId } = Route.useParams()
  // const navigate = useNavigate() // Uncomment if needed

  const { data: project, isLoading, error } = useProject()

  if (isLoading) return <div className="h-[80vh] flex items-center justify-center"><Loader /></div>
  if (error || !project) return <div className="p-8 text-center text-red-500">Error loading project</div>

  // Calculate onboarding progress
  const completedSteps = ONBOARDING_STEPS.filter(s => s.completed).length
  const progressPercentage = (completedSteps / ONBOARDING_STEPS.length) * 100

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
            <Button asChild variant="secondary" className="h-9">
               <a href={`https://${project.id}.yourservice.com`} target="_blank" rel="noreferrer">
                  <ExternalLink className="mr-2 h-4 w-4" />
                  View Live Site
               </a>
            </Button>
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
              <CardTitle className="text-sm font-medium">Total Views</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">12,348</div>
              <p className="text-xs text-muted-foreground text-green-600 flex items-center mt-1">
                 +20.1% <span className="text-muted-foreground ml-1">from last month</span>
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
                Last updated 2 hours ago
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Form Submissions</CardTitle>
              <MousePointerClick className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">+573</div>
              <p className="text-xs text-muted-foreground text-green-600 flex items-center mt-1">
                 +12% <span className="text-muted-foreground ml-1">conversion rate</span>
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Site Status</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {/* LOGIC: Change these booleans to test different states */}
              {(() => {
                const isPublished = true; // Replace with project.isPublished
                const isSystemNormal = true; // Replace with system status check

                if (!isSystemNormal) {
                  return (
                    <>
                      <div className="text-2xl font-bold text-yellow-600 flex items-center gap-2">
                        <AlertTriangle className="h-6 w-6" />
                        System Issues
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        We are experiencing some delays.
                      </p>
                    </>
                  );
                }

                if (isPublished) {
                  return (
                    <>
                      <div className="text-2xl font-bold text-green-600 flex items-center gap-2">
                        <span className="relative flex h-3 w-3">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
                        </span>
                        Live
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        Your site is online and reachable.
                      </p>
                    </>
                  );
                }

                return (
                  <>
                    <div className="text-2xl font-bold text-blue-600 flex items-center gap-2">
                      <Globe className="h-6 w-6" />
                      Unpublished
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      Site is in draft mode. Only you can see it.
                    </p>
                  </>
                );
              })()}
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
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={MOCK_TRAFFIC_DATA}>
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
              </div>
            </CardContent>
          </Card>

          {/* Getting Started / Onboarding Card */}
          <Card className="col-span-4 md:col-span-2 lg:col-span-3 flex flex-col py-0 gap-0 overflow-hidden">
  
  {/* 1. We removed py-6 from Card, so we must add pt-6 here to fix the top spacing */}
  <CardHeader className="pt-6">
    <CardTitle className="flex items-center gap-2">
      <Zap className="h-4 w-4 text-yellow-500 fill-yellow-500" /> 
      Getting Started
    </CardTitle>
    <CardDescription>
      Complete these steps to launch your site.
    </CardDescription>
  </CardHeader>

  {/* 2. Add pb-6 to Content to ensure there is space before the footer starts */}
  <CardContent className="flex-1 pb-6">
    <div className="mb-6 space-y-2">
      <div className="flex justify-between text-sm font-medium">
          <span>Progress</span>
          <span>{Math.round(progressPercentage)}%</span>
      </div>
      <Progress value={progressPercentage} className="h-2" />
    </div>

    <div className="space-y-4">
      {ONBOARDING_STEPS.map((step) => (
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
                   <Button size={"sm"} variant="secondary" className="ml-auto h-6 text-xs" asChild>
                      <Link to="/project/$projectId/pages" params={{ projectId }}>
                          Go
                      </Link>
                   </Button>
              )}
          </div>
      ))}
    </div>
  </CardContent>

  {/* 3. Footer now touches the bottom edge. We add padding inside it. */}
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
                    {MOCK_LEADS.map((lead, i) => (
                        <TableRow key={i}>
                            <TableCell className="font-medium">{lead.email}</TableCell>
                            <TableCell>
                                <Badge variant="secondary" className="rounded-md font-normal">
                                    {lead.source}
                                </Badge>
                            </TableCell>
                            <TableCell className="text-right text-muted-foreground">{lead.date}</TableCell>
                        </TableRow>
                    ))}
                    {MOCK_LEADS.length === 0 && (
                         <TableRow>
                            <TableCell colSpan={3} className="text-center h-24 text-muted-foreground">
                                No leads yet. Share your site to get started!
                            </TableCell>
                        </TableRow>
                    )}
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
                <Button variant="outline" className="justify-start h-12">
                    <Globe className="mr-2 h-4 w-4" />
                    Connect Custom Domain
                </Button>
                <Button variant="outline" className="justify-start h-12">
                    <BarChart2 className="mr-2 h-4 w-4" />
                    Configure SEO Settings
                </Button>
             </CardContent>
           </Card>

        </div>
      </div>
    </SiteWrapper>
  )
}