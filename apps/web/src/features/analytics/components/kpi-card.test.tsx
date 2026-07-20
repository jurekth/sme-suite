import { describe, expect, it } from "bun:test"
import { Children, isValidElement } from "react"
import type { ReactElement, ReactNode } from "react"
import { XAxis } from "recharts"

import { KpiCard } from "./kpi-card"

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
})
