import { createFileRoute } from '@tanstack/react-router'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import Loader from '@/components/loader'
import { SiteWrapper } from '@/components/site-wrapper'
import { useProject } from '@/hooks/use-project'
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
} from 'recharts'
import {
  CheckCircle2,
  Bot,
  Sparkles,
  Search,
  MapPin,
  Store,
  Globe,
  Facebook,
  ChevronRight,
  TrendingUp,
  Share2,
  AlertCircle,
  ExternalLink
} from 'lucide-react'
import { t } from '@lingui/core/macro'
import { Trans, useLingui } from '@lingui/react/macro'

// --- Constants & Config ---

const AI_PLATFORMS = [
  { name: 'ChatGPT', status: 'Not Visible', icon: Bot, theme: 'emerald' },
  { name: 'Gemini', status: 'Not Visible', icon: Sparkles, theme: 'blue' },
  { name: 'Claude', status: 'Not Visible', icon: Bot, theme: 'orange' },
  { name: 'Perplexity', status: 'Not Visible', icon: Search, theme: 'teal' },
  { name: 'Grok', status: 'Not Visible', icon: SquareTerminal, theme: 'zinc' },
]

const DIRECTORIES = [
  { name: 'Google Business', status: 'Not Listed', icon: Globe, theme: 'blue' },
  { name: 'Yelp', status: 'Not Listed', icon: Store, theme: 'red' },
  { name: 'Facebook', status: 'Not Listed', icon: Facebook, theme: 'indigo' },
]

const CHECKLIST_ITEMS = [
  { id: 1, label: t`Publish your website`, completed: true },
  { id: 2, label: t`Connect Google Business Profile`, completed: false },
  { id: 3, label: t`Get your first review`, completed: false },
  { id: 4, label: t`List on 2+ directories`, completed: false },
]

// --- Icons ---

function SquareTerminal(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24" height="24" viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth="2"
      strokeLinecap="round" strokeLinejoin="round"
      {...props}
    >
      <path d="m7 11 2-2-2-2" /><path d="M11 13h4" /><rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
    </svg>
  )
}

// --- Route ---

export const Route = createFileRoute('/_authenticated/project/$projectId/_discoverability')({
  component: RouteComponent,
})

function RouteComponent() {
  Route.useParams()
  const { data: project, isLoading, error } = useProject()
  const { t } = useLingui()

  // Derived State
  const completedCount = CHECKLIST_ITEMS.filter(i => i.completed).length
  const progressPercentage = (completedCount / CHECKLIST_ITEMS.length) * 100
  const currentScore = 15 // Example generic score derived from data

  if (isLoading) return <div className="h-[80vh] flex items-center justify-center"><Loader message={t`Loading...`} /></div>
  if (error || !project) return <div className="p-8 text-center text-destructive"><Trans>Unable to load project data.</Trans></div>

  return (
    <SiteWrapper title={t`Discoverability`}>
      <div className="p-4 md:p-8 max-w-7xl mx-auto w-full space-y-8">
        
        {/* Header */}
        <header className="flex flex-col md:flex-row md:items-start justify-between gap-4 border-b pb-6">
          <div className="space-y-1">
            <h1 className="text-3xl font-bold tracking-tight text-foreground"><Trans>Visibility Overview</Trans></h1>
            <p className="text-muted-foreground max-w-2xl text-lg">
              <Trans>Track how your business is perceived by AI models and local directories.</Trans>
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm">
              <Share2 className="mr-2 h-4 w-4" /> <Trans>Share Report</Trans>
            </Button>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* --- LEFT COLUMN (Metrics & Data) --- */}
          <div className="lg:col-span-8 space-y-8">
            
            {/* 1. Score Visualization */}
            <section aria-label="Visibility Score">
              <ScoreCard score={currentScore} />
            </section>

            {/* 2. Detailed Breakdowns */}
            <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
               <PlatformList
                 title={t`AI Platforms`}
                 subtitle={t`Presence in Large Language Models`}
                 icon={Sparkles}
                 items={AI_PLATFORMS}
               />
               <PlatformList
                 title={t`Directories`}
                 subtitle={t`Traditional Search & Maps`}
                 icon={MapPin}
                 items={DIRECTORIES}
               />
            </section>
          </div>

          {/* --- RIGHT COLUMN (Action Items) --- */}
          <aside className="lg:col-span-4 space-y-6">
            
            {/* 3. Setup Checklist */}
            <Card className="border-primary/10 bg-primary/5 shadow-sm">
              <CardHeader className="pb-3 border-b border-primary/10">
                <div className="flex items-center justify-between mb-2">
                  <CardTitle className="text-base font-semibold"><Trans>Setup Progress</Trans></CardTitle>
                  <span className="text-xs font-mono font-medium text-primary bg-primary/10 px-2 py-1 rounded-full">
                    {Math.round(progressPercentage)}%
                  </span>
                </div>
                <Progress value={progressPercentage} className="h-2" />
              </CardHeader>
              <CardContent className="pt-4 space-y-1">
                {CHECKLIST_ITEMS.map((item) => (
                  <ChecklistItem key={item.id} item={item} />
                ))}
              </CardContent>
            </Card>

            {/* 4. Primary CTA */}
            <GoogleConnectCard />

            {/* 5. Information Note */}
            <div className="rounded-lg border bg-muted/40 p-4 text-sm text-muted-foreground flex gap-3">
              <AlertCircle className="h-5 w-5 shrink-0 text-amber-500" />
              <p>
                <Trans>AI models have a training cutoff. Updates made today may take 2-4 weeks to reflect in search results.</Trans>
              </p>
            </div>

          </aside>
        </div>
      </div>
    </SiteWrapper>
  )
}

// --- Sub-Components ---

function ScoreCard({ score }: { score: number }) {
  // Chart Data Configuration
  const data = [
    { name: 'Score', value: score },
    { name: 'Remaining', value: 100 - score },
  ]
  const colors = ['var(--primary)', 'var(--muted)'] // Using CSS variables for theming

  return (
    <Card className="overflow-hidden shadow-sm">
      <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x">
        {/* Text Side */}
        <div className="p-6 md:p-8 col-span-2 flex flex-col justify-center gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <CardTitle className="text-xl"><Trans>Discoverability Score</Trans></CardTitle>
              <Badge variant="secondary" className="font-normal text-xs uppercase tracking-wider"><Trans>Beta</Trans></Badge>
            </div>
            <CardDescription className="text-base">
              <Trans>Your combined presence score across LLMs and directories.</Trans>
              <br />
              <span className="text-foreground font-medium"><Trans>A higher score increases your chances of being recommended by AI.</Trans></span>
            </CardDescription>
          </div>
          
          {score < 50 && (
             <div className="inline-flex items-center gap-2 text-sm font-medium text-amber-600 bg-amber-50 px-3 py-2 rounded-md self-start border border-amber-100">
               <TrendingUp className="h-4 w-4" />
               <Trans>Connect more directories to boost this score.</Trans>
             </div>
          )}
        </div>

        {/* Chart Side */}
        <div className="p-6 bg-muted/10 flex flex-col items-center justify-center relative">
          <div className="h-[160px] w-full max-w-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  cx="50%"
                  cy="80%"
                  startAngle={180}
                  endAngle={0}
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={0}
                  dataKey="value"
                  stroke="none"
                  cornerRadius={10}
                >
                  {data.map((_entry, index) => (
                    <Cell key={`cell-${index}`} fill={colors[index]} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 top-0 flex flex-col items-center justify-center pt-8 pointer-events-none">
              <span className="text-5xl font-bold tracking-tighter text-foreground">{score}</span>
              <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">/ 100</span>
            </div>
          </div>
        </div>
      </div>
    </Card>
  )
}

function PlatformList({ title, subtitle, icon: Icon, items }: { title: string, subtitle: string, icon: any, items: any[] }) {
  return (
    <Card className="flex flex-col h-full shadow-sm">
      <CardHeader className="pb-4">
        <CardTitle className="text-lg flex items-center gap-2">
          <Icon className="h-5 w-5 text-muted-foreground" />
          {title}
        </CardTitle>
        <CardDescription>{subtitle}</CardDescription>
      </CardHeader>
      <CardContent className="flex-1 p-0">
        <div className="divide-y">
          {items.map((item) => (
            <div key={item.name} className="flex items-center justify-between p-4 hover:bg-muted/50 transition-colors group">
              <div className="flex items-center gap-3">
                <div className={`
                  p-2 rounded-md transition-colors
                  ${item.theme === 'emerald' && 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'}
                  ${item.theme === 'blue' && 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'}
                  ${item.theme === 'orange' && 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400'}
                  ${item.theme === 'teal' && 'bg-teal-100 text-teal-700 dark:bg-teal-900/30 dark:text-teal-400'}
                  ${item.theme === 'zinc' && 'bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-400'}
                  ${item.theme === 'red' && 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'}
                  ${item.theme === 'indigo' && 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400'}
                `}>
                  <item.icon className="h-4 w-4" />
                </div>
                <span className="font-medium text-sm">{item.name}</span>
              </div>
              
              <Badge variant="outline" className={`
                font-normal whitespace-nowrap
                ${item.status === 'Not Visible' || item.status === 'Not Listed' 
                  ? 'bg-muted/50 text-muted-foreground hover:bg-muted' 
                  : 'bg-green-50 text-green-700 border-green-200'}
              `}>
                {item.status}
              </Badge>
            </div>
          ))}
        </div>
      </CardContent>
      <CardFooter className="p-3 border-t bg-muted/10">
        <Button variant="ghost" className="w-full text-xs h-8 text-muted-foreground hover:text-foreground">
          <Trans>View Details</Trans> <ChevronRight className="h-3 w-3 ml-1" />
        </Button>
      </CardFooter>
    </Card>
  )
}

function ChecklistItem({ item }: { item: any }) {
  return (
    <button 
      className={`
        w-full group flex items-start gap-3 p-3 rounded-md text-left transition-all border
        ${item.completed 
          ? 'bg-muted/20 border-transparent' 
          : 'bg-card border-border hover:border-primary/50 hover:shadow-sm'}
      `}
    >
      <div className={`
        mt-0.5 h-5 w-5 rounded-full border flex items-center justify-center shrink-0 transition-colors
        ${item.completed 
          ? 'bg-primary border-primary text-primary-foreground' 
          : 'border-muted-foreground/30 group-hover:border-primary'}
      `}>
        {item.completed && <CheckCircle2 className="h-3.5 w-3.5" />}
      </div>
      <div className="flex-1">
        <span className={`text-sm font-medium transition-colors ${item.completed ? 'text-muted-foreground line-through' : 'text-foreground'}`}>
          {item.label}
        </span>
      </div>
    </button>
  )
}

function GoogleConnectCard() {
  return (
    <Card className="overflow-hidden border-blue-200 dark:border-blue-900 shadow-md">
      <div className="bg-gradient-to-br from-blue-50 to-white dark:from-blue-950/40 dark:to-background p-6 flex flex-col items-center text-center space-y-4">
        <div className="relative">
          <div className="h-12 w-12 bg-white dark:bg-blue-950 rounded-xl shadow-sm border border-blue-100 dark:border-blue-900 flex items-center justify-center">
            <MapPin className="h-6 w-6 text-blue-600 dark:text-blue-400" />
          </div>
          <div className="absolute -bottom-1 -right-1 bg-white dark:bg-black p-0.5 rounded-full shadow-sm ring-1 ring-black/5">
             <Globe className="w-3 h-3 text-blue-500" />
          </div>
        </div>
        
        <div className="space-y-1">
          <h3 className="font-semibold text-foreground"><Trans>Connect Google Business</Trans></h3>
          <p className="text-xs text-muted-foreground leading-relaxed px-4">
            <Trans>Verifying your physical existence is the #1 way to improve AI visibility.</Trans>
          </p>
        </div>

        <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white" size="sm">
          <Trans>Connect Now</Trans> <ExternalLink className="ml-2 h-3 w-3" />
        </Button>
      </div>
    </Card>
  )
}
