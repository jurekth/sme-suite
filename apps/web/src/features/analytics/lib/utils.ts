import type { RangeValue } from "./constants"
import { ranges } from "./constants"

export function getRange(value: RangeValue): (typeof ranges)[number] {
  return ranges.find((range) => range.value === value) ?? ranges[1]!
}

export function floorToTrafficBucket(date: Date, bucketHours: number) {
  if (bucketHours >= 24) {
    const bucketDays = bucketHours / 24
    const bucket = new Date(date)
    bucket.setUTCHours(0, 0, 0, 0)
    const dayOfYear = Math.floor(
      (bucket.getTime() -
        new Date(Date.UTC(bucket.getUTCFullYear(), 0, 0)).getTime()) /
      86400000,
    )
    const alignedDay = Math.floor(dayOfYear / bucketDays) * bucketDays
    bucket.setUTCMonth(0, alignedDay)
    return bucket
  }

  const bucket = new Date(date)
  bucket.setUTCMinutes(0, 0, 0)
  bucket.setUTCHours(Math.floor(bucket.getUTCHours() / bucketHours) * bucketHours)
  return bucket
}

export function addTrafficBucket(date: Date, bucketHours: number) {
  const next = new Date(date)
  next.setUTCHours(next.getUTCHours() + bucketHours)
  return next
}

export function formatTrafficBucketKey(date: Date) {
  const year = date.getUTCFullYear()
  const month = String(date.getUTCMonth() + 1).padStart(2, "0")
  const day = String(date.getUTCDate()).padStart(2, "0")
  const hour = String(date.getUTCHours()).padStart(2, "0")
  return `${year}-${month}-${day} ${hour}:00:00`
}

export function formatTrafficBucketLabel(date: Date, timeRange: RangeValue) {
  if (timeRange === "24h") {
    return date.toLocaleTimeString("en-US", {
      hour: "numeric",
      hour12: true,
    })
  }

  if (timeRange === "7d") {
    return date.toLocaleDateString("en-US", { weekday: "short" }).slice(0, 2)
  }

  if (timeRange === "12m") {
    return `Week ${getIsoWeek(date)}`
  }

  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" })
}

function getIsoWeek(date: Date) {
  const weekDate = new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()),
  )
  const day = weekDate.getUTCDay() || 7
  weekDate.setUTCDate(weekDate.getUTCDate() + 4 - day)
  const yearStart = Date.UTC(weekDate.getUTCFullYear(), 0, 1)

  return Math.ceil((weekDate.getTime() - yearStart + 86400000) / 604800000)
}

export function formatTitleCase(value: string) {
  return value
    .replace(/[-_]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, (letter) => letter.toUpperCase())
}

export function formatDeviceName(value: string) {
  const normalized = value.toLowerCase()
  if (normalized === "desktop") return "Desktop"
  if (normalized === "mobile") return "Mobile"
  if (normalized === "tablet") return "Tablet"
  if (normalized === "bot") return "Bot"
  if (normalized === "unknown") return "Unknown"
  return formatTitleCase(value)
}

export function formatSourceName(value: string) {
  const normalized = value
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .split("/")[0]
    ?.replace(/^www\./, "") ?? value.toLowerCase()

  if (normalized === "direct") return "Direct"
  if (normalized === "organic") return "Organic Search"
  if (normalized === "referral") return "Referral"
  if (normalized === "social") return "Social"
  if (normalized.includes("google")) return "Google"
  if (normalized.includes("chatgpt") || normalized.includes("openai")) return "ChatGPT"
  if (normalized.includes("reddit")) return "Reddit"
  if (normalized.includes("bing")) return "Bing"
  if (normalized.includes("youtube")) return "YouTube"
  if (normalized.includes("facebook")) return "Facebook"
  if (normalized.includes("linkedin")) return "LinkedIn"
  if (normalized.includes("instagram")) return "Instagram"
  if (normalized.includes("duckduckgo")) return "DuckDuckGo"
  if (normalized.includes("producthunt")) return "Product Hunt"
  if (normalized.includes("indiehackers")) return "Indie Hackers"
  if (normalized.includes("newsletter")) return "Newsletter"

  return formatTitleCase(value)
}

export function formatCompact(value: number) {
  if (value >= 1000) {
    const compact = value / 1000
    return `${Number.isInteger(compact) ? compact.toFixed(0) : compact.toFixed(1)}k`
  }

  return value.toLocaleString()
}

export function formatDuration(seconds: number) {
  const minutes = Math.floor(seconds / 60)
  const remainingSeconds = Math.floor(seconds % 60)
  return `${minutes}m ${remainingSeconds}s`
}

export function sum(values: number[]) {
  return values.reduce((total, value) => total + value, 0)
}

export function average(values: number[]) {
  return values.length === 0 ? 0 : sum(values) / values.length
}

export function getTrend(
  values: number[],
  mode: "sum" | "average" = "sum",
  lowerIsBetter = false,
): { label: string; tone: "positive" | "neutral" | "negative" } {
  if (values.length < 2) {
    return { label: "0", tone: "neutral" }
  }

  const middle = Math.floor(values.length / 2)
  const previousValues = values.slice(0, middle)
  const currentValues = values.slice(middle)
  const previous = mode === "sum" ? sum(previousValues) : average(previousValues)
  const current = mode === "sum" ? sum(currentValues) : average(currentValues)

  if (previous === 0 && current === 0) {
    return { label: "0", tone: "neutral" }
  }

  if (previous === 0) {
    return { label: "100", tone: lowerIsBetter ? "negative" : "positive" }
  }

  const change = ((current - previous) / previous) * 100
  const improved = lowerIsBetter ? change <= 0 : change >= 0
  return {
    label: `${Math.abs(change).toFixed(1)}`,
    tone: improved ? "positive" : "negative",
  }
}
