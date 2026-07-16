export interface AnalyticsTrafficBucket {
  date: string
  visitors: number
  sessions: number
  bounceRate: number
  avgDuration: number
}

export interface AnalyticsDashboardData {
  kpi: {
    visitors: number
    pageviews: number
    bounceRate: number
    avgDuration: number
    activeNow: number
    experienceScore: number
  }
  traffic: AnalyticsTrafficBucket[]
  sources: Array<{ name: string; value: number }>
  devices: Array<{ name: string; value: number }>
  pages: Array<{ name: string; value: number }>
  countries: Array<{ name: string; value: number }>
  activity: Array<{ slot: number; sessions: number }>
}

export interface TrafficPoint {
  label: string
  visitors: number
  sessions: number
  bounceRate: number
  avgDuration: number
}

export interface NamedValue {
  name: string
  value: number
  color?: string
}
