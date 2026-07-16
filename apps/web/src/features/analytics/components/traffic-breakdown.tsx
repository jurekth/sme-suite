import { useEffect, useState, type ReactNode } from "react"

import { cn } from "@/lib/utils"
import { Text } from "@/components/ui/text"
import { Surface } from "@/components/ui/surface"
import { useLingui } from "@lingui/react/macro"

export type TrafficBreakdownTab = string

export interface TrafficBreakdownEntry {
  name: string
  value: number
  countryCode?: string
  icon?: ReactNode
  valueLabel?: string
}

export interface TrafficBreakdownGroup {
  id: string
  label: string
  items: TrafficBreakdownEntry[]
}

export type TrafficBreakdownItems = Record<TrafficBreakdownTab, TrafficBreakdownEntry[]>

interface TrafficBreakdownProps
  extends Omit<React.ComponentProps<"div">, "children"> {
  activeGroupId?: string
  activeTab?: string
  defaultGroupId?: string
  defaultTab?: string
  emptyLabel?: string
  groups?: TrafficBreakdownGroup[]
  heading?: string
  itemsByTab?: Partial<TrafficBreakdownItems>
  maxRows?: number
  onGroupChange?: (groupId: string) => void
  onTabChange?: (tab: string) => void
  showTabs?: boolean
  valueFormatter?: (value: number, item: TrafficBreakdownEntry) => string
}

const defaultTrafficBreakdownItems: TrafficBreakdownItems = {
  countries: [
    { name: "United States", value: 3984, countryCode: "us" },
    { name: "United Kingdom", value: 1833, countryCode: "gb" },
    { name: "India", value: 1517, countryCode: "in" },
    { name: "Vietnam", value: 961, countryCode: "vn" },
    { name: "South Korea", value: 956, countryCode: "kr" },
    { name: "Canada", value: 887, countryCode: "ca" },
    { name: "Germany", value: 704, countryCode: "de" },
  ],
  regions: [
    { name: "California", value: 2964, countryCode: "us" },
    { name: "England", value: 1833, countryCode: "gb" },
    { name: "Maharashtra", value: 1229, countryCode: "in" },
    { name: "New York", value: 1020, countryCode: "us" },
    { name: "Ho Chi Minh", value: 961, countryCode: "vn" },
    { name: "Seoul", value: 956, countryCode: "kr" },
    { name: "Karnataka", value: 887, countryCode: "in" },
  ],
  cities: [
    { name: "Los Angeles", value: 1246, countryCode: "us" },
    { name: "London", value: 1183, countryCode: "gb" },
    { name: "Mumbai", value: 927, countryCode: "in" },
    { name: "New York City", value: 861, countryCode: "us" },
    { name: "Ho Chi Minh City", value: 812, countryCode: "vn" },
    { name: "Seoul", value: 789, countryCode: "kr" },
    { name: "Bengaluru", value: 744, countryCode: "in" },
  ],
}

const numberFormatter = new Intl.NumberFormat("en-US")

export function TrafficBreakdown({
  activeGroupId,
  activeTab,
  className,
  defaultGroupId,
  defaultTab = "regions",
  emptyLabel,
  groups,
  heading,
  itemsByTab,
  maxRows,
  onGroupChange,
  onTabChange,
  showTabs,
  style,
  valueFormatter = formatNumber,
  ...props
}: TrafficBreakdownProps) {
  const { t } = useLingui()
  const resolvedHeading = heading ?? t`Locations`
  const resolvedEmptyLabel = emptyLabel ?? t`No traffic data`
  const resolvedGroups =
    groups?.length ? groups : getGroupsFromItems(itemsByTab ?? defaultTrafficBreakdownItems)
  const initialGroupId =
    defaultGroupId ?? defaultTab ?? resolvedGroups[0]?.id ?? "regions"
  const [internalGroupId, setInternalGroupId] = useState<string>(initialGroupId)
  const requestedGroupId = activeGroupId ?? activeTab ?? internalGroupId
  const selectedGroup =
    resolvedGroups.find((group) => group.id === requestedGroupId) ?? resolvedGroups[0]
  const rows = maxRows
    ? selectedGroup?.items.slice(0, maxRows) ?? []
    : selectedGroup?.items ?? []
  const maxValue = Math.max(...rows.map((row) => row.value), 1)
  const shouldShowTabs = showTabs ?? resolvedGroups.length > 1
  const [isScrolled, setIsScrolled] = useState(false)

  useEffect(() => {
    setIsScrolled(false)
  }, [selectedGroup?.id])

  function handleGroupChange(groupId: string) {
    if (activeGroupId === undefined && activeTab === undefined) {
      setInternalGroupId(groupId)
    }

    onGroupChange?.(groupId)
    onTabChange?.(groupId)
  }

  return (
    <Surface
      className={cn(
        "relative flex h-[322px] w-[356px] flex-col overflow-hidden p-4",
        className,
      )}
      style={{
        fontFamily:
          'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
        letterSpacing: 0,
        ...style,
      }}
      {...props}
    >
      <div className="mb-2 flex shrink-0 items-start justify-between">
        <Text variant="heading-sm">{resolvedHeading}</Text>
        {shouldShowTabs && (
          <div className="flex items-center gap-[13px] text-[14px] leading-[17px]">
            {resolvedGroups.map((group) => {
              const isSelected = group.id === selectedGroup?.id

              return (
                <button
                  key={group.id}
                  type="button"
                  aria-pressed={isSelected}
                  className={cn(
                    "p-0 font-semibold text-[#8f8b86] outline-none transition-colors",
                    "focus-visible:text-[#05070d]",
                    isSelected && "text-[#05070d]",
                  )}
                  onClick={() => handleGroupChange(group.id)}
                >
                  {group.label}
                </button>
              )
            })}
          </div>
        )}
      </div>

      <div className="relative min-h-0 flex-1">
        <ol
          className="h-full overflow-y-auto overscroll-contain pb-[28px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          onScroll={(event) => setIsScrolled(event.currentTarget.scrollTop > 0)}
        >
          {rows.length ? rows.map((row) => {
            const barWidth = `${Math.max((row.value / maxValue) * 100, 6)}%`

            return (
              <li
                key={`${selectedGroup?.id}-${row.name}`}
                className="relative mb-[4px] h-[36px] pl-2"
              >
                <span
                  className="absolute inset-y-0 left-0 rounded-md bg-neutral-200/50"
                  style={{ width: barWidth }}
                />
                <div className="relative grid h-full grid-cols-[minmax(0,1fr)_72px] items-center">
                  <div className="flex min-w-0 items-center gap-[8px]">
                    <TrafficBreakdownIcon item={row} />
                    <span className="truncate text-[14px] font-medium leading-none text-[#17191d]">
                      {row.name}
                    </span>
                  </div>
                  <span className="text-right pr-2 text-[14px] font-medium leading-none text-[#666a70]">
                    {row.valueLabel ?? valueFormatter(row.value, row)}
                  </span>
                </div>
              </li>
            )
          }) : (
            <li className="flex h-[104px] items-center justify-center text-[13px] font-medium text-[#8f8b86]">
              {resolvedEmptyLabel}
            </li>
          )}
        </ol>

        {isScrolled && (
          <div className="pointer-events-none absolute inset-x-0 top-0 h-[24px] bg-gradient-to-b from-white/85 via-white/55 to-white/0" />
        )}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[35px] rounded-b-[17px] bg-gradient-to-b from-white/0 via-white/55 to-white/85" />
      </div>
    </Surface>
  )
}

function getGroupsFromItems(itemsByTab: Partial<TrafficBreakdownItems>) {
  return Object.entries(itemsByTab).map(([id, items]) => ({
    id,
    label: formatGroupLabel(id),
    items: items ?? [],
  }))
}

function formatGroupLabel(value: string) {
  return value
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase())
}

function formatNumber(value: number) {
  return numberFormatter.format(value)
}

function TrafficBreakdownIcon({ item }: { item: TrafficBreakdownEntry }) {
  if (item.countryCode) {
    return <Flag countryCode={item.countryCode} />
  }

  if (!item.icon) {
    return null
  }

  return (
    <span
      className="flex h-[18px] w-[18px] shrink-0 items-center justify-center"
      aria-hidden="true"
    >
      {item.icon}
    </span>
  )
}

function Flag({ countryCode }: { countryCode: string }) {
  return (
    <span
      className="flex h-[16px] w-[16px] shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#f3f4f5] shadow-[inset_0_0_0_1px_rgba(15,23,42,0.08)]"
      aria-hidden="true"
    >
      <span className={cn("fi fis text-[16px]", `fi-${countryCode.toLowerCase()}`)} />
    </span>
  )
}
