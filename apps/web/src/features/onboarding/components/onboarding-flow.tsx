import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"
import { cn } from "@/lib/utils"
import { orpc } from "@/utils/orpc"
import { useLingui } from "@lingui/react/macro"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useNavigate } from "@tanstack/react-router"
import { AnimatePresence, motion } from "framer-motion"
import {
  ArrowLeft,
  BadgeCheck,
  BriefcaseBusiness,
  Building2,
  CircleDollarSign,
  Globe2,
  HandHelping,
  Lightbulb,
  ListPlus,
  Loader2,
  MapPin,
  MessageSquareText,
  MousePointerClick,
  Navigation,
  PiggyBank,
  Sparkles,
  Target,
  TrendingUp,
  Users,
  WalletCards,
  type LucideIcon,
} from "lucide-react"
import { useMemo, useState } from "react"

const STEPS = ["business", "revenue", "goals", "location", "details", "name"] as const
type Step = (typeof STEPS)[number]

interface OnboardingFlowProps {
  onComplete?: () => void
}

interface Choice {
  value: string
  label: string
}

const STEP_ICONS: Record<Step, [LucideIcon, LucideIcon, LucideIcon]> = {
  business: [Lightbulb, BriefcaseBusiness, HandHelping],
  revenue: [CircleDollarSign, PiggyBank, WalletCards],
  goals: [MousePointerClick, Target, TrendingUp],
  location: [MapPin, Globe2, Navigation],
  details: [MessageSquareText, Users, ListPlus],
  name: [BadgeCheck, Building2, Sparkles],
}

const STEP_ICON_COLORS: Record<Step, string> = {
  business: "text-red-500",
  revenue: "text-emerald-600",
  goals: "text-blue-600",
  location: "text-amber-600",
  details: "text-violet-600",
  name: "text-cyan-600",
}

function splitList(value: string): string[] {
  return value
    .split(/[\n,]/)
    .map((item) => item.trim())
    .filter(Boolean)
}

export function OnboardingFlow({ onComplete }: OnboardingFlowProps = {}) {
  const { t } = useLingui()
  const [stepIndex, setStepIndex] = useState(0)
  const [businessType, setBusinessType] = useState("")
  const [revenue, setRevenue] = useState("")
  const [goals, setGoals] = useState<string[]>([])
  const [operatingModel, setOperatingModel] = useState("")
  const [location, setLocation] = useState("")
  const [description, setDescription] = useState("")
  const [audience, setAudience] = useState("")
  const [offerings, setOfferings] = useState("")
  const [name, setName] = useState("")
  const [creating, setCreating] = useState(false)

  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const step = STEPS[stepIndex] ?? "business"

  const revenueChoices = useMemo<Choice[]>(
    () => [
      { value: "starting", label: t`Just starting` },
      { value: "1-1000", label: t`$1 to $1,000` },
      { value: "1001-5000", label: t`$1,001 to $5,000` },
      { value: "5001-15000", label: t`$5,001 to $15,000` },
      { value: "15000-plus", label: t`$15,000+` },
      { value: "prefer-not", label: t`Prefer not to say` },
    ],
    [t],
  )

  const goalChoices = useMemo<Choice[]>(
    () => [
      { value: "get-enquiries", label: t`Get more enquiries` },
      { value: "show-services", label: t`Explain my services` },
      { value: "showcase-work", label: t`Showcase my work` },
      { value: "take-bookings", label: t`Take bookings` },
      { value: "sell-products", label: t`Sell products` },
      { value: "share-updates", label: t`Share updates` },
    ],
    [t],
  )

  const operatingChoices = useMemo<Choice[]>(
    () => [
      { value: "local", label: t`Local customers` },
      { value: "online", label: t`Online or remote` },
      { value: "both", label: t`Local and online` },
      { value: "flexible", label: t`No fixed location` },
    ],
    [t],
  )

  const createProject = useMutation(
    orpc.project.create.mutationOptions({
      onSuccess: async (data) => {
        await queryClient.invalidateQueries({ queryKey: orpc.project.getAll.key() })
        toast.success(t`Your site is ready to shape`)
        onComplete?.()
        if (data?.id) {
          navigate({ to: "/project/$projectId", params: { projectId: data.id } })
        }
      },
      onError: () => {
        setCreating(false)
        toast.error(t`We couldn't create your site. Please try again.`)
      },
    }),
  )

  const goBack = () => setStepIndex((current) => Math.max(0, current - 1))
  const goNext = () => setStepIndex((current) => Math.min(STEPS.length - 1, current + 1))

  const toggleGoal = (value: string) => {
    setGoals((current) =>
      current.includes(value)
        ? current.filter((goal) => goal !== value)
        : [...current, value],
    )
  }

  const handleCreate = () => {
    const trimmedName = name.trim()
    if (!trimmedName || createProject.isPending) return

    const revenueLabel = revenueChoices.find((choice) => choice.value === revenue)?.label
    const goalLabels = goalChoices
      .filter((choice) => goals.includes(choice.value))
      .map((choice) => choice.label)
    const operatingLabel = operatingChoices.find(
      (choice) => choice.value === operatingModel,
    )?.label
    const storedLocation = [operatingLabel, location.trim()].filter(Boolean).join(" — ")

    setCreating(true)
    createProject.mutate({
      name: trimmedName,
      description: description.trim() || undefined,
      profile: {
        category: businessType.trim(),
        revenue: revenueLabel,
        location: storedLocation || undefined,
        audience: audience.trim() || undefined,
        offerings: splitList(offerings),
        goals: goalLabels,
      },
    })
  }

  if (creating) {
    return (
      <div className="flex min-h-svh w-full items-center justify-center bg-white px-6 font-sans">
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          <Loader2 className="mx-auto size-7 animate-spin text-muted-foreground" aria-hidden="true" />
          <h1 className="mt-5 text-xl font-bold tracking-tight">{t`Creating ${name.trim()}`}</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {t`We're preparing your workspace and a starting page.`}
          </p>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="relative flex min-h-svh w-full flex-col overflow-hidden bg-white font-sans">
      <main className="flex flex-1 items-center justify-center px-5 py-20 sm:px-8">
        <AnimatePresence mode="wait">
          <motion.section
            key={step}
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -12 }}
            transition={{ duration: 0.18 }}
            className="relative w-full max-w-[520px]"
          >
            {stepIndex > 0 && (
              <button
                type="button"
                onClick={goBack}
                aria-label={t`Back`}
                className="absolute left-0 top-0 flex size-8 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-neutral-100 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
              >
                <ArrowLeft className="size-4" aria-hidden="true" />
              </button>
            )}

            <StepIcons step={step} />

            {step === "business" && (
              <Question title={t`What type of business are you building?`}>
                <Textarea
                  autoFocus
                  value={businessType}
                  onChange={(event) => setBusinessType(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" && !event.shiftKey && businessType.trim()) {
                      event.preventDefault()
                      goNext()
                    }
                  }}
                  placeholder={t`Residential cleaning, general contracting, AI consulting...`}
                  className="h-[86px] min-h-[86px] resize-none rounded-2xl border border-neutral-200 bg-neutral-50 px-5 py-4 text-sm shadow-xs focus-visible:ring-neutral-300/60"
                />
                <NextButton onClick={goNext} disabled={!businessType.trim()} label={t`Next`} />
              </Question>
            )}

            {step === "revenue" && (
              <Question title={t`What is your current monthly revenue?`}>
                <ChoiceGrid
                  choices={revenueChoices}
                  selected={[revenue]}
                  onSelect={(value) => setRevenue(value)}
                />
                <NextButton onClick={goNext} disabled={!revenue} label={t`Next`} />
              </Question>
            )}

            {step === "goals" && (
              <Question
                title={t`What should your website help with?`}
                description={t`Select everything that fits.`}
              >
                <ChoiceGrid
                  choices={goalChoices}
                  selected={goals}
                  onSelect={toggleGoal}
                />
                <NextButton onClick={goNext} label={goals.length ? t`Next` : t`Skip for now`} />
              </Question>
            )}

            {step === "location" && (
              <Question title={t`Where do you work with customers?`}>
                <ChoiceGrid
                  choices={operatingChoices}
                  selected={[operatingModel]}
                  onSelect={(value) => setOperatingModel(value)}
                  columns={2}
                />
                {(operatingModel === "local" || operatingModel === "both") && (
                  <Input
                    autoFocus
                    value={location}
                    onChange={(event) => setLocation(event.target.value)}
                    placeholder={t`City, region, or service area`}
                    className="mt-2 h-11 w-full rounded-xl border border-neutral-200 bg-neutral-50 px-4 shadow-xs"
                  />
                )}
                <NextButton onClick={goNext} disabled={!operatingModel} label={t`Next`} />
              </Question>
            )}

            {step === "details" && (
              <Question
                title={t`Want to add a little more detail?`}
                description={t`This is optional and can be changed later.`}
              >
                <Textarea
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder={t`What makes your business useful or different?`}
                  className="h-[76px] min-h-[76px] resize-none rounded-2xl border border-neutral-200 bg-neutral-50 px-4 py-3 text-sm shadow-xs"
                />
                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  <Input
                    value={audience}
                    onChange={(event) => setAudience(event.target.value)}
                    placeholder={t`Ideal customer`}
                    className="h-11 w-full rounded-xl border border-neutral-200 bg-neutral-50 px-4 shadow-xs"
                  />
                  <Input
                    value={offerings}
                    onChange={(event) => setOfferings(event.target.value)}
                    placeholder={t`Main services, comma separated`}
                    className="h-11 w-full rounded-xl border border-neutral-200 bg-neutral-50 px-4 shadow-xs"
                  />
                </div>
                <NextButton
                  onClick={goNext}
                  label={description.trim() || audience.trim() || offerings.trim() ? t`Next` : t`Skip for now`}
                />
              </Question>
            )}

            {step === "name" && (
              <Question title={t`What is your business called?`}>
                <Input
                  autoFocus
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" && name.trim()) handleCreate()
                  }}
                  placeholder={t`For example, Northwind Plumbing`}
                  className="h-12 w-full rounded-xl border border-neutral-200 bg-neutral-50 px-4 text-base shadow-xs"
                />
                <NextButton
                  onClick={handleCreate}
                  disabled={!name.trim()}
                  label={t`Create project`}
                />
              </Question>
            )}
          </motion.section>
        </AnimatePresence>
      </main>

      <StepDots current={stepIndex} count={STEPS.length} />
    </div>
  )
}

function StepIcons({ step }: { step: Step }) {
  const icons = STEP_ICONS[step]

  return (
    <div className={cn("mb-5 flex items-center justify-center gap-3", STEP_ICON_COLORS[step])}>
      {icons.map((Icon, index) => (
        <Icon key={index} className="size-[18px]" strokeWidth={2} aria-hidden="true" />
      ))}
    </div>
  )
}

function Question({
  title,
  description,
  children,
}: {
  title: string
  description?: string
  children: React.ReactNode
}) {
  return (
    <div>
      <h1 className="text-xl font-bold tracking-tight text-neutral-950 sm:text-[22px]">{title}</h1>
      {description && <p className="mt-1.5 text-sm text-muted-foreground">{description}</p>}
      <div className="mt-5">{children}</div>
    </div>
  )
}

function ChoiceGrid({
  choices,
  selected,
  onSelect,
  columns = 3,
}: {
  choices: Choice[]
  selected: string[]
  onSelect: (value: string) => void
  columns?: 2 | 3
}) {
  return (
    <div className={cn("grid gap-2", columns === 3 ? "grid-cols-2 sm:grid-cols-3" : "grid-cols-2")}>
      {choices.map((choice) => {
        const isSelected = selected.includes(choice.value)

        return (
          <button
            key={choice.value}
            type="button"
            aria-pressed={isSelected}
            onClick={() => onSelect(choice.value)}
            className={cn(
              "min-h-11 rounded-xl bg-neutral-100 px-3 py-2 text-center text-sm font-semibold text-neutral-900 outline-none transition-colors hover:bg-neutral-200 focus-visible:ring-2 focus-visible:ring-ring/40",
              isSelected && "bg-neutral-900 text-white hover:bg-neutral-800",
            )}
          >
            {choice.label}
          </button>
        )
      })}
    </div>
  )
}

function NextButton({
  onClick,
  label,
  disabled = false,
}: {
  onClick: () => void
  label: string
  disabled?: boolean
}) {
  return (
    <Button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="mt-5 h-11 w-full rounded-xl shadow-sm"
    >
      {label}
    </Button>
  )
}

function StepDots({ current, count }: { current: number; count: number }) {
  return (
    <div className="absolute bottom-7 left-1/2 flex -translate-x-1/2 items-center gap-1.5" aria-hidden="true">
      {Array.from({ length: count }, (_, index) => (
        <span
          key={index}
          className={cn(
            "size-1.5 rounded-full bg-neutral-200 transition-all",
            index === current && "w-5 bg-neutral-400",
          )}
        />
      ))}
    </div>
  )
}
