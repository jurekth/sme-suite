import { formatCompact } from "@f/analytics/lib/utils"
import { Trans, useLingui } from "@lingui/react/macro"

export function ScreenshotTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean
  payload?: Array<{ name?: string; value?: number | string; color?: string }>
  label?: string | number
}) {
  const { t } = useLingui()
  if (!active || !payload?.length) return null

  return (
    <div className="rounded-[8px] border border-[#e4e5e7] bg-white px-3 py-2 text-[11px] shadow-[0_8px_18px_rgba(15,23,42,0.12)]">
      <p className="mb-1 font-semibold text-[#202126]">{label}</p>
      {payload.map((item) => (
        <p key={item.name} className="text-[#747b85]">
          {t`${item.name}: ${formatCompact(Number(item.value ?? 0))}`}
        </p>
      ))}
    </div>
  )
}
