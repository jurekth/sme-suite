import { describe, expect, it } from "bun:test"
import { Children, isValidElement } from "react"
import type { ReactElement, ReactNode } from "react"
import { Area, AreaChart, Line, XAxis } from "recharts"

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
  it("uses the traffic point label for hover tooltips", () => {
    const card = KpiCard({
      label: "Sessions",
      value: "12",
      delta: { label: "5", tone: "positive" },
      color: "#1288ff",
      data: [
        {
          label: "Mo",
          sessions: 12,
          visitors: 10,
          bounceRate: 0.25,
          avgDuration: 90,
        },
      ],
      dataKey: "sessions",
    })

    const xAxis = findElement(card, XAxis)

    expect(xAxis).toBeDefined()
    expect(xAxis?.props).toMatchObject({ dataKey: "label", hide: true })
  })

  it("keeps the timescale but hides only leading empty values", () => {
    const data: TrafficPoint[] = [
      {
        label: "Mo",
        sessions: 0,
        visitors: 0,
        bounceRate: 0,
        avgDuration: 0,
      },
      {
        label: "Tu",
        sessions: 12,
        visitors: 10,
        bounceRate: 0.25,
        avgDuration: 90,
      },
      {
        label: "We",
        sessions: 0,
        visitors: 0,
        bounceRate: 0,
        avgDuration: 0,
      },
      {
        label: "Th",
        sessions: 8,
        visitors: 6,
        bounceRate: 0,
        avgDuration: 45,
      },
    ]
    const card = KpiCard({
      label: "Sessions",
      value: "20",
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
            emptyValue: number | null
          }
        >
      }
    ).data
    const area = findElement(card, Area)
    const emptyLine = findElement(card, Line)

    expect(chartData?.map((point) => point.label)).toEqual(["Mo", "Tu", "We", "Th"])
    expect(chartData?.map((point) => point.chartValue)).toEqual([null, 12, 0, 8])
    expect(chartData?.map((point) => point.emptyValue)).toEqual([0, 0, null, null])
    expect(area?.props).toMatchObject({ dataKey: "chartValue" })
    expect(emptyLine?.props).toMatchObject({
      dataKey: "emptyValue",
      stroke: "#d7d9dd",
      tooltipType: "none",
    })
  })

  it("shows no data instead of a sparkline when every traffic point is empty", () => {
    const card = KpiCard({
      label: "Sessions",
      value: "0",
      delta: { label: "0", tone: "neutral" },
      color: "#1288ff",
      data: [
        {
          label: "Mo",
          sessions: 0,
          visitors: 0,
          bounceRate: 0,
          avgDuration: 0,
        },
      ],
      dataKey: "sessions",
    })

    const areaChart = findElement(card, AreaChart)
    const noData = findElementByTestId(card, "kpi-no-data")

    expect(areaChart).toBeUndefined()
    expect(noData).toBeDefined()
    expect(noData?.props).toMatchObject({ children: "No data" })
  })

  it("keeps a genuine zero when the traffic bucket contains data", () => {
    const card = KpiCard({
      label: "Bounce rate",
      value: "0%",
      delta: { label: "0", tone: "neutral" },
      color: "#848994",
      data: [
        {
          label: "Mo",
          sessions: 2,
          visitors: 2,
          bounceRate: 0,
          avgDuration: 60,
        },
      ],
      dataKey: "bounceRate",
    })

    const areaChart = findElement(card, AreaChart)
    const chartData = (
      areaChart?.props as {
        data?: Array<TrafficPoint & { chartValue: number | null }>
      }
    ).data

    expect(chartData?.[0]?.chartValue).toBe(0)
  })
})

function findElementByTestId(
  node: ReactNode,
  testId: string,
): ReactElement | undefined {
  if (!isValidElement(node)) return undefined

  const props = node.props as { children?: ReactNode; "data-testid"?: string }
  if (props["data-testid"] === testId) return node

  for (const child of Children.toArray(props.children)) {
    const match = findElementByTestId(child, testId)
    if (match) return match
  }

  return undefined
}
