import { ArrowUp, ArrowDown } from "lucide-react"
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
      ? "bg-[#d8f7e8] text-[#00af55]"
      : tone === "negative"
        ? "bg-[#ffe1e1] text-[#d52f2f]"
        : "bg-[#e9eaec] text-[#22252a]"

  const icon = tone === "positive" ? <ArrowUp className="size-3.5" /> : tone === "negative" ? <ArrowDown className="size-3.5" /> : null

  return (
    <span
      className={`flex items-center rounded-full px-2 py-[3px] text-sm font-semibold leading-none ${className}`}
    >
      <span className="flex items-center gap-0.5">
        {icon}
        {children}
        %
      </span>
    </span>
  )
}
