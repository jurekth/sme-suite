import { ArrowUp, ArrowDown } from "lucide-react"
import { Trans } from "@lingui/react/macro"
import type { DeltaTone } from "../lib/constants"

export function DeltaBadge({
  tone,
  children,
}: {
  tone: DeltaTone
  children: string
}) {
  const className =
    tone === "positive"
      ? "bg-[#d8f7e888] text-[#00af55]"
      : tone === "negative"
        ? "bg-[#ffe1e188] text-[#d52f2f]"
        : "bg-[#e9eaec88] text-[#22252a]"

  const icon = tone === "positive" ? <ArrowUp className="size-3" /> : tone === "negative" ? <ArrowDown className="size-3" /> : null

  return (
    <span
      className={`flex items-center rounded-full px-1 py-[3px] text-xs font-semibold leading-none ${className}`}
    >
      <span className="flex items-center gap-0.5">
        {icon}
        {children}
        <Trans>%</Trans>
      </span>
    </span>
  )
}
