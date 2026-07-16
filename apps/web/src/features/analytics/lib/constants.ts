const cardShadow =
  "shadow-[0_1px_0_rgba(15,23,42,0.04),0_8px_18px_rgba(15,23,42,0.08)]"

const USE_MOCK_ANALYTICS_DATA = false

const ranges = [
  { label: "24H", value: "24h", days: 1, bucketHours: 1 },
  { label: "7D", value: "7d", days: 7, bucketHours: 6 },
  { label: "30D", value: "30d", days: 30, bucketHours: 24 },
  { label: "90D", value: "90d", days: 90, bucketHours: 72 },
  { label: "12M", value: "12m", days: 365, bucketHours: 168 },
] as const

const deviceColors = ["#1089ff", "#0869d5", "#4eb4ff", "#74c7ff", "#9ad7ff"]

type RangeValue = (typeof ranges)[number]["value"]
type DeltaTone = "positive" | "neutral" | "negative"

export { cardShadow, USE_MOCK_ANALYTICS_DATA, ranges, deviceColors }
export type { RangeValue, DeltaTone }
