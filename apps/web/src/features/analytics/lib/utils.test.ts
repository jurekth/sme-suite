import { describe, expect, it } from "bun:test"

import { formatTrafficBucketLabel } from "./utils"

describe("formatTrafficBucketLabel", () => {
  const date = new Date("2026-07-13T12:00:00Z")

  it("uses an hour for the 24-hour range", () => {
    expect(formatTrafficBucketLabel(date, "24h")).toMatch(/^\d{1,2} (AM|PM)$/)
  })

  it("uses a two-letter weekday for the 7-day range", () => {
    expect(formatTrafficBucketLabel(date, "7d")).toBe("Mo")
  })

  it("uses a date for the 30-day range", () => {
    expect(formatTrafficBucketLabel(date, "30d")).toBe("Jul 13")
  })

  it("uses an ISO week for the 12-month range", () => {
    expect(formatTrafficBucketLabel(date, "12m")).toBe("Week 29")
  })
})
