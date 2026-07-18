import { Button } from "@/components/ui/button"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import { Input } from "@/components/ui/input"
import { Progress } from "@/components/ui/progress"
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
  ArrowRight,
  BriefcaseBusiness,
  Check,
  ChevronDown,
  HeartPulse,
  Loader2,
  Palette,
  Plus,
  ShoppingBag,
  Sparkles,
  Utensils,
  Wrench,
  type LucideIcon,
} from "lucide-react"
import { useMemo, useState } from "react"

type Step = "business" | "goals" | "creating"

interface ChoiceOption {
  value: string
  label: string
  description: string
  icon: LucideIcon
}

interface OnboardingFlowProps {
  mode?: "page" | "dialog"
  onCancel?: () => void
  onComplete?: () => void
}

function splitList(value: string): string[] {
  return value
    .split(/[\n,]/)
    .map((item) => item.trim())
    .filter(Boolean)
}

export function OnboardingFlow({
  mode = "page",
  onCancel,
  onComplete,
}: OnboardingFlowProps = {}) {
  const { t } = useLingui()
  const [step, setStep] = useState<Step>("business")
  const [name, setName] = useState("")
  const [category, setCategory] = useState("")
  const [customCategory, setCustomCategory] = useState("")
  const [selectedGoals, setSelectedGoals] = useState<string[]>([])
  const [detailsOpen, setDetailsOpen] = useState(false)
  const [description, setDescription] = useState("")
  const [location, setLocation] = useState("")
  const [audience, setAudience] = useState("")
  const [offerings, setOfferings] = useState("")

  const queryClient = useQueryClient()
  const navigate = useNavigate()

  const businessTypes = useMemo<ChoiceOption[]>(
    () => [
      {
        value: "local-service",
        label: t`Local service`,
        description: t`Trades, repairs, and in-person help`,
        icon: Wrench,
      },
      {
        value: "professional-service",
        label: t`Professional service`,
        description: t`Consulting, finance, legal, and agencies`,
        icon: BriefcaseBusiness,
      },
      {
        value: "shop-retail",
        label: t`Shop or retail`,
        description: t`Products, stores, and online selling`,
        icon: ShoppingBag,
      },
      {
        value: "food-hospitality",
        label: t`Food and hospitality`,
        description: t`Restaurants, cafés, stays, and events`,
        icon: Utensils,
      },
      {
        value: "health-wellness",
        label: t`Health and wellness`,
        description: t`Care, fitness, beauty, and wellbeing`,
        icon: HeartPulse,
      },
      {
        value: "creative-portfolio",
        label: t`Creative or portfolio`,
        description: t`Design, photography, art, and personal work`,
        icon: Palette,
      },
    ],
    [t],
  )

  const websiteGoals = useMemo<ChoiceOption[]>(
    () => [
      {
        value: "get-enquiries",
        label: t`Get more enquiries`,
        description: t`Help visitors call, email, or request a quote`,
        icon: Sparkles,
      },
      {
        value: "show-services",
        label: t`Explain my services`,
        description: t`Make what you offer easy to understand`,
        icon: BriefcaseBusiness,
      },
      {
        value: "showcase-work",
        label: t`Showcase my work`,
        description: t`Build trust with projects, photos, or results`,
        icon: Palette,
      },
      {
        value: "take-bookings",
        label: t`Take bookings`,
        description: t`Guide customers toward an appointment`,
        icon: Check,
      },
      {
        value: "sell-products",
        label: t`Sell products`,
        description: t`Present a catalogue or prepare for a shop`,
        icon: ShoppingBag,
      },
      {
        value: "share-updates",
        label: t`Share updates`,
        description: t`Publish news, articles, or useful advice`,
        icon: Plus,
      },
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
        setStep("goals")
        toast.error(t`We couldn't create your site. Please try again.`)
      },
    }),
  )

  const trimmedName = name.trim()
  const activeStep = step === "business" ? 1 : 2

  const handleContinue = () => {
    if (!trimmedName) return
    setStep("goals")
  }

  const handleSubmit = () => {
    if (!trimmedName || createProject.isPending) return

    const selectedCategory =
      category === "other"
        ? customCategory.trim()
        : businessTypes.find((option) => option.value === category)?.label
    const goals = websiteGoals
      .filter((option) => selectedGoals.includes(option.value))
      .map((option) => option.label)

    setStep("creating")
    createProject.mutate({
      name: trimmedName,
      description: description.trim() || undefined,
      profile: {
        category: selectedCategory || undefined,
        location: location.trim() || undefined,
        audience: audience.trim() || undefined,
        offerings: splitList(offerings),
        goals,
      },
    })
  }

  const toggleGoal = (value: string) => {
    setSelectedGoals((current) =>
      current.includes(value)
        ? current.filter((goal) => goal !== value)
        : [...current, value],
    )
  }

  return (
    <div
      className={cn(
        "flex w-full flex-col bg-background font-sans",
        mode === "page" && "min-h-screen",
      )}
    >
      <header
        className={cn(
          "mx-auto flex h-16 w-full items-center justify-between px-5 sm:px-8",
          mode === "page" ? "max-w-6xl" : "border-b pr-14 sm:pr-16",
        )}
      >
        <div className="flex items-center gap-2">
          <span className="flex size-8 items-center justify-center rounded-xl border bg-white shadow-xs">
            <Sparkles className="size-4" aria-hidden="true" />
          </span>
          <span className="text-sm font-semibold">
            {mode === "page" ? "Klero" : t`Create a new project`}
          </span>
        </div>

        {step !== "creating" && (
          <div className="flex items-center gap-3 text-xs font-medium text-muted-foreground">
            <span>{t`Step ${activeStep} of 2`}</span>
            <Progress value={activeStep * 50} className="h-1.5 w-20 bg-layer-3" />
          </div>
        )}
      </header>

      <main
        className={cn(
          "mx-auto flex w-full max-w-4xl px-4 sm:px-8",
          mode === "page" ? "flex-1 items-center py-8 sm:py-12" : "py-6 sm:py-8",
        )}
      >
        <AnimatePresence mode="wait">
          {step === "business" && (
            <motion.form
              key="business"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="w-full"
              onSubmit={(event) => {
                event.preventDefault()
                handleContinue()
              }}
            >
              <div className="mb-8 max-w-2xl">
                <p className="mb-2 text-sm font-semibold text-muted-foreground">
                  {t`Let's get the basics right`}
                </p>
                <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                  {t`What are you building?`}
                </h1>
                <p className="mt-3 text-base text-muted-foreground sm:text-lg">
                  {t`Start with a name and choose the closest match. You can refine everything later.`}
                </p>
              </div>

              <div className="rounded-3xl border bg-white p-5 shadow-sm sm:p-8">
                <div className="mb-8">
                  <label htmlFor="business-name" className="mb-2 block text-sm font-semibold">
                    {t`Business name`}
                  </label>
                  <Input
                    id="business-name"
                    autoFocus
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder={t`For example, Northwind Plumbing`}
                    className="h-12 w-full border border-border bg-background px-4 text-base font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
                  />
                </div>

                <fieldset>
                  <div className="mb-3 flex items-baseline justify-between gap-4">
                    <legend className="text-sm font-semibold">{t`What best describes it?`}</legend>
                    <span className="text-xs text-muted-foreground">{t`Optional`}</span>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {businessTypes.map((option) => (
                      <ChoiceCard
                        key={option.value}
                        option={option}
                        selected={category === option.value}
                        onClick={() => setCategory(option.value)}
                      />
                    ))}
                    <ChoiceCard
                      option={{
                        value: "other",
                        label: t`Something else`,
                        description: t`Tell us in your own words`,
                        icon: Plus,
                      }}
                      selected={category === "other"}
                      onClick={() => setCategory("other")}
                    />
                  </div>

                  <AnimatePresence initial={false}>
                    {category === "other" && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden"
                      >
                        <Input
                          autoFocus
                          value={customCategory}
                          onChange={(event) => setCustomCategory(event.target.value)}
                          placeholder={t`For example, community organisation`}
                          aria-label={t`Business type`}
                          className="mt-3 h-11 w-full border border-border bg-background px-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
                        />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </fieldset>

                <div className="mt-8 flex flex-col-reverse items-center justify-between gap-3 border-t pt-5 sm:flex-row">
                  {onCancel ? (
                    <Button type="button" variant="ghost" onClick={onCancel} className="w-full sm:w-auto">
                      {t`Cancel`}
                    </Button>
                  ) : (
                    <p className="text-center text-xs text-muted-foreground sm:text-left">
                      {t`Only the business name is required.`}
                    </p>
                  )}
                  <Button type="submit" size="lg" disabled={!trimmedName} className="w-full sm:w-auto">
                    {t`Continue`}
                    <ArrowRight aria-hidden="true" />
                  </Button>
                </div>
              </div>
            </motion.form>
          )}

          {step === "goals" && (
            <motion.form
              key="goals"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="w-full"
              onSubmit={(event) => {
                event.preventDefault()
                handleSubmit()
              }}
            >
              <div className="mb-8 max-w-2xl">
                <p className="mb-2 text-sm font-semibold text-muted-foreground">
                  {t`Make it fit ${trimmedName}`}
                </p>
                <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                  {t`What should your website help with?`}
                </h1>
                <p className="mt-3 text-base text-muted-foreground sm:text-lg">
                  {t`Select everything that fits, or skip this for now.`}
                </p>
              </div>

              <div className="rounded-3xl border bg-white p-5 shadow-sm sm:p-8">
                <fieldset>
                  <div className="mb-3 flex items-baseline justify-between gap-4">
                    <legend className="text-sm font-semibold">{t`Website goals`}</legend>
                    <span className="text-xs text-muted-foreground">{t`Select all that fit`}</span>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {websiteGoals.map((option) => (
                      <ChoiceCard
                        key={option.value}
                        option={option}
                        selected={selectedGoals.includes(option.value)}
                        onClick={() => toggleGoal(option.value)}
                        compact
                      />
                    ))}
                  </div>
                </fieldset>

                <Collapsible open={detailsOpen} onOpenChange={setDetailsOpen} className="mt-6 border-t pt-2">
                  <CollapsibleTrigger asChild>
                    <button
                      type="button"
                      className="flex w-full items-center justify-between rounded-xl px-1 py-4 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
                    >
                      <span>
                        <span className="block text-sm font-semibold">{t`Add more business details`}</span>
                        <span className="mt-0.5 block text-xs text-muted-foreground">
                          {t`Optional context you can also add later in Settings`}
                        </span>
                      </span>
                      <ChevronDown
                        aria-hidden="true"
                        className={cn("size-4 transition-transform", detailsOpen && "rotate-180")}
                      />
                    </button>
                  </CollapsibleTrigger>
                  <CollapsibleContent className="space-y-5 pb-3 pt-2">
                    <div>
                      <label htmlFor="business-description" className="mb-2 block text-sm font-medium">
                        {t`Short description`}
                      </label>
                      <Textarea
                        id="business-description"
                        value={description}
                        onChange={(event) => setDescription(event.target.value)}
                        placeholder={t`What makes your business useful or different?`}
                        className="min-h-24 border border-border bg-background"
                      />
                    </div>
                    <div className="grid gap-5 sm:grid-cols-2">
                      <div>
                        <label htmlFor="business-location" className="mb-2 block text-sm font-medium">
                          {t`Location or service area`}
                        </label>
                        <Input
                          id="business-location"
                          value={location}
                          onChange={(event) => setLocation(event.target.value)}
                          placeholder={t`Berlin, Germany or Online`}
                          className="h-11 w-full border border-border bg-background px-4"
                        />
                      </div>
                      <div>
                        <label htmlFor="business-audience" className="mb-2 block text-sm font-medium">
                          {t`Ideal customer`}
                        </label>
                        <Input
                          id="business-audience"
                          value={audience}
                          onChange={(event) => setAudience(event.target.value)}
                          placeholder={t`For example, local homeowners`}
                          className="h-11 w-full border border-border bg-background px-4"
                        />
                      </div>
                    </div>
                    <div>
                      <label htmlFor="business-offerings" className="mb-2 block text-sm font-medium">
                        {t`Main products or services`}
                      </label>
                      <Input
                        id="business-offerings"
                        value={offerings}
                        onChange={(event) => setOfferings(event.target.value)}
                        placeholder={t`Repairs, installations, emergency call-outs`}
                        className="h-11 w-full border border-border bg-background px-4"
                      />
                      <p className="mt-1.5 text-xs text-muted-foreground">{t`Separate items with commas.`}</p>
                    </div>
                  </CollapsibleContent>
                </Collapsible>

                <div className="mt-4 flex flex-col-reverse items-center justify-between gap-3 border-t pt-5 sm:flex-row">
                  <Button type="button" variant="ghost" onClick={() => setStep("business")} className="w-full sm:w-auto">
                    <ArrowLeft aria-hidden="true" />
                    {t`Back`}
                  </Button>
                  <div className="flex w-full flex-col items-center gap-2 sm:w-auto sm:items-end">
                    <Button type="submit" size="lg" className="w-full sm:w-auto">
                      {t`Create my site`}
                      <ArrowRight aria-hidden="true" />
                    </Button>
                    <span className="text-xs text-muted-foreground">{t`You can change these choices anytime.`}</span>
                  </div>
                </div>
              </div>
            </motion.form>
          )}

          {step === "creating" && (
            <motion.div
              key="creating"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="mx-auto w-full max-w-lg rounded-3xl border bg-white p-8 text-center shadow-sm sm:p-12"
            >
              <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-layer-2">
                <Loader2 className="size-6 animate-spin" aria-hidden="true" />
              </span>
              <h1 className="mt-6 text-2xl font-bold tracking-tight">{t`Creating ${trimmedName}`}</h1>
              <p className="mt-2 text-sm text-muted-foreground">
                {t`We're preparing your workspace and a starting page.`}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  )
}

function ChoiceCard({
  option,
  selected,
  onClick,
  compact = false,
}: {
  option: ChoiceOption
  selected: boolean
  onClick: () => void
  compact?: boolean
}) {
  const Icon = option.icon

  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={cn(
        "group relative flex min-h-24 items-start gap-3 rounded-2xl border bg-background p-4 text-left outline-none transition-colors hover:border-foreground/30 hover:bg-layer-1 focus-visible:ring-2 focus-visible:ring-ring/40",
        compact && "min-h-20",
        selected && "border-foreground bg-layer-2",
      )}
    >
      <span
        className={cn(
          "flex size-9 shrink-0 items-center justify-center rounded-xl border bg-white text-muted-foreground transition-colors",
          selected && "border-foreground bg-foreground text-background",
        )}
      >
        {selected ? <Check aria-hidden="true" /> : <Icon aria-hidden="true" />}
      </span>
      <span className="min-w-0 pt-0.5">
        <span className="block text-sm font-semibold">{option.label}</span>
        <span className="mt-1 block text-xs leading-relaxed text-muted-foreground">
          {option.description}
        </span>
      </span>
    </button>
  )
}
