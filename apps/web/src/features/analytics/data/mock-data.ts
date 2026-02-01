export const visitsData = [
  { date: "2024-04-01", visits: 120, unique: 90 },
  { date: "2024-04-02", visits: 132, unique: 95 },
  { date: "2024-04-03", visits: 101, unique: 80 },
  { date: "2024-04-04", visits: 154, unique: 110 },
  { date: "2024-04-05", visits: 190, unique: 130 },
  { date: "2024-04-06", visits: 230, unique: 170 },
  { date: "2024-04-07", visits: 210, unique: 160 },
  { date: "2024-04-08", visits: 180, unique: 140 },
  { date: "2024-04-09", visits: 160, unique: 120 },
  { date: "2024-04-10", visits: 195, unique: 145 },
  { date: "2024-04-11", visits: 215, unique: 165 },
  { date: "2024-04-12", visits: 250, unique: 190 },
  { date: "2024-04-13", visits: 270, unique: 200 },
  { date: "2024-04-14", visits: 290, unique: 210 },
  { date: "2024-04-15", visits: 310, unique: 230 },
]

export const deviceData = [
  { device: "mobile", visitors: 450, fill: "var(--color-mobile)" },
  { device: "desktop", visitors: 850, fill: "var(--color-desktop)" },
  { device: "tablet", visitors: 120, fill: "var(--color-tablet)" },
]

export const browserData = [
  { browser: "chrome", visitors: 275, fill: "var(--color-chrome)" },
  { browser: "safari", visitors: 200, fill: "var(--color-safari)" },
  { browser: "firefox", visitors: 187, fill: "var(--color-firefox)" },
  { browser: "edge", visitors: 173, fill: "var(--color-edge)" },
  { browser: "other", visitors: 90, fill: "var(--color-other)" },
]

export const sourceData = [
  { source: "Google", visitors: 450, fill: "var(--color-google)" },
  { source: "Direct", visitors: 320, fill: "var(--color-direct)" },
  { source: "Twitter", visitors: 180, fill: "var(--color-twitter)" },
  { source: "Facebook", visitors: 120, fill: "var(--color-facebook)" },
  { source: "LinkedIn", visitors: 80, fill: "var(--color-linkedin)" },
]

export const pagesData = [
  { path: "/", views: 1250, time: "1m 32s" },
  { path: "/about", views: 420, time: "2m 15s" },
  { path: "/contact", views: 350, time: "0m 50s" },
  { path: "/blog/new-features", views: 280, time: "3m 10s" },
  { path: "/products/widget", views: 190, time: "1m 45s" },
  { path: "/pricing", views: 150, time: "1m 10s" },
]

export const countryData = [
  { country: "United States", visitors: 520, code: "US" },
  { country: "United Kingdom", visitors: 210, code: "GB" },
  { country: "Germany", visitors: 180, code: "DE" },
  { country: "Canada", visitors: 150, code: "CA" },
  { country: "France", visitors: 120, code: "FR" },
]

export const kpiData = [
  {
    title: "Total Visits",
    value: "12,345",
    change: "+12.5%",
    trend: "up",
    period: "vs last 30 days"
  },
  {
    title: "Unique Visitors",
    value: "8,234",
    change: "+8.2%",
    trend: "up",
    period: "vs last 30 days"
  },
  {
    title: "Bounce Rate",
    value: "42.3%",
    change: "-2.1%",
    trend: "down", 
    period: "vs last 30 days"
  },
  {
    title: "Avg. Session",
    value: "2m 45s",
    change: "+15s",
    trend: "up",
    period: "vs last 30 days"
  }
]
