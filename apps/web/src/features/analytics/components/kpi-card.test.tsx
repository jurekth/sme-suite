import { describe, expect, it } from "bun:test"
import { Children, isValidElement } from "react"
import type { ReactElement, ReactNode } from "react"
import { Area, AreaChart, Line } from "recharts"

import { KpiCard } from "./kpi-card"
import type { TrafficPoint } from "../lib/types"

function findElement(
  node: ReactNode,
  type: ReactElement["type"],
): ReactElement | undefined {
  if (!isValidElement(node)) return undefined
  if (node.type === type) return node

  const children = (node.props as { children?: ReactNode }).children

  for (const child of Children.toArray(children)) {
    const match = findElement(child, type)
    if (match) return match
  }

  return undefined
}

describe("KpiCard", () => {
  it("renders only the leading empty interval at 60% line opacity", () => {
    const data: TrafficPoint[] = [
      {
        label: "0",
        sessions: 0,
        visitors: 0,
        bounceRate: 0,
        avgDuration: 0,
      },
      {
        label: "1",
        sessions: 12,
        visitors: 10,
        bounceRate: 0.25,
        avgDuration: 90,
      },
      {
        label: "2",
        sessions: 0,
        visitors: 0,
        bounceRate: 0,
        avgDuration: 0,
      },
    ]
    const card = KpiCard({
      label: "Sessions",
      value: "12",
      delta: { label: "5", tone: "positive" },
      color: "#1288ff",
      data,
      dataKey: "sessions",
    })

    const areaChart = findElement(card, AreaChart)
    const chartData = (
      areaChart?.props as {
        data?: Array<
          TrafficPoint & {
            chartValue: number | null
            leadingValue: number | null
          }
        >
      }
    ).data
    const leadingLine = findElement(card, Line)
    const actualArea = findElement(card, Area)

    expect(chartData?.map((point) => point.label)).toEqual(["0", "1", "2"])
    expect(chartData?.map((point) => point.leadingValue)).toEqual([0, 0, null])
    expect(chartData?.map((point) => point.chartValue)).toEqual([null, 12, 0])
    expect(leadingLine?.props).toMatchObject({
      dataKey: "leadingValue",
      stroke: "#1288ff",
      strokeOpacity: 0.6,
      tooltipType: "none",
    })
    expect(actualArea?.props).toMatchObject({
      dataKey: "chartValue",
      stroke: "#1288ff",
    })
  })

  it("uses the 60% line for a completely empty series", () => {
    const card = KpiCard({
      label: "Sessions",
      value: "0",
      delta: { label: "0", tone: "neutral" },
      color: "#1288ff",
      data: [
        {
          label: "0",
          sessions: 0,
          visitors: 0,
          bounceRate: 0,
          avgDuration: 0,
        },
        {
          label: "1",
          sessions: 0,
          visitors: 0,
          bounceRate: 0,
          avgDuration: 0,
        },
      ],
      dataKey: "sessions",
    })

    const areaChart = findElement(card, AreaChart)
    const chartData = (
      areaChart?.props as {
        data?: Array<{ chartValue: number | null; leadingValue: number | null }>
      }
    ).data

    expect(chartData?.map((point) => point.leadingValue)).toEqual([0, 0])
    expect(chartData?.map((point) => point.chartValue)).toEqual([null, null])
  })
})
