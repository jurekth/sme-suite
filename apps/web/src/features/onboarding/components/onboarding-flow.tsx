import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { orpc } from "@/utils/orpc"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useNavigate } from "@tanstack/react-router"
import { Trans, useLingui } from "@lingui/react/macro"
import { AnimatePresence, motion } from "framer-motion"
import { ArrowRight, Sparkles, Loader2, ArrowLeft } from "lucide-react"
import { useState } from "react"
import { toast } from "@/components/ui/toast"

const STEPS = ["type", "revenue", "location", "name", "generating"] as const
type Step = typeof STEPS[number]

// Added emojis to visualize growth stages
const REVENUE_OPTIONS = [
  "🌱 $0 (Pre-revenue)", "🐣 $1k - $5k", 
  "📈 $5k - $20k", "🚀 $20k - $50k", 
  "🏢 $50k - $100k", "🦄 $100k+"
]

export function OnboardingFlow() {
  const { t } = useLingui()
  const [step, setStep] = useState<Step>("type")
  const [formData, setFormData] = useState({
    type: "",
    revenue: "",
    location: "",
    name: "",
  })

  const queryClient = useQueryClient()
  const navigate = useNavigate()

  const createProject = useMutation(orpc.project.create.mutationOptions({
    onSuccess: async (data) => {
      await queryClient.invalidateQueries({ queryKey: orpc.project.getAll.key() })
      setTimeout(() => {
        toast.success(t`Workspace ready 🚀`)
        if (data?.id) navigate({ to: "/project/$projectId", params: { projectId: data.id } })
      }, 800)
    },
    onError: () => {
      setStep("type")
      toast.error(t`Something went wrong 😓`)
    }
  }))

  const handleNext = () => {
    const currentIndex = STEPS.indexOf(step)
    const nextStep = STEPS[currentIndex + 1]
    if (nextStep) setStep(nextStep)
    else handleSubmit()
  }

  const handleBack = () => {
    const currentIndex = STEPS.indexOf(step)
    const prevStep = STEPS[currentIndex - 1]
    if (prevStep) setStep(prevStep)
  }

  const handleSubmit = () => {
    setStep("generating")
    createProject.mutate({ 
      name: formData.name,
      description: formData.type, 
    })
  }

  const handleChange = (field: keyof typeof formData) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({ ...prev, [field]: e.target.value }))
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      if (step === "type" && !formData.type) return
      if (step === "location" && !formData.location) return
      if (step === "name" && !formData.name) return
      step === "name" ? handleSubmit() : handleNext()
    }
  }

  // Calculate Progress
  const progress = ((STEPS.indexOf(step) + 1) / (STEPS.length - 1)) * 100

  return (
    <div className="min-h-screen w-full bg-background flex flex-col font-sans">
      
      {/* Header */}
      <div className="w-full h-16 px-6 flex items-center justify-between">
         <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4" />
            <span className="font-semibold text-sm">Seya</span>
         </div>
      </div>

      {/* Main Content Container */}
      <div className="flex-1 flex flex-col items-center justify-center p-6 max-w-2xl mx-auto w-full">
        <AnimatePresence mode="wait">
          
          {/* STEP 1: TYPE */}
          {step === "type" && (
            <motion.div 
                key="type" 
                initial={{ opacity: 0, y: 10 }} 
                animate={{ opacity: 1, y: 0 }} 
                exit={{ opacity: 0, y: -10 }}
                className="w-full space-y-6"
            >
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
                <Trans>What type of business are you building? 🏗️</Trans>
              </h1>
              <Input 
                autoFocus
                placeholder={t`e.g. Design Agency 🎨`}
                value={formData.type}
                onChange={handleChange("type")}
                onKeyDown={handleKeyDown}
                className="h-14 text-lg"
              />
            </motion.div>
          )}

          {/* STEP 2: REVENUE */}
          {step === "revenue" && (
            <motion.div 
                key="revenue" 
                initial={{ opacity: 0, y: 10 }} 
                animate={{ opacity: 1, y: 0 }} 
                exit={{ opacity: 0, y: -10 }}
                className="w-full space-y-6"
            >
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
                <Trans>What is your monthly revenue? 💸</Trans>
              </h1>
              {/* 3 Columns x 2 Rows Grid */}
              <div className="grid grid-cols-3 gap-4"> 
                {REVENUE_OPTIONS.map((option) => (
                  <Button
                    key={option}
                    variant={formData.revenue === option ? "default" : "outline"}
                    className="h-24 white-space-normal text-wrap px-2 text-base"
                    onClick={() => {
                      setFormData(prev => ({ ...prev, revenue: option }))
                      // Optional: Auto-advance could be added here
                    }}
                  >
                    {option}
                  </Button>
                ))}
              </div>
            </motion.div>
          )}

          {/* STEP 3: LOCATION */}
          {step === "location" && (
            <motion.div 
                key="location" 
                initial={{ opacity: 0, y: 10 }} 
                animate={{ opacity: 1, y: 0 }} 
                exit={{ opacity: 0, y: -10 }}
                className="w-full space-y-6"
            >
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
                <Trans>Where is your business located? 📍</Trans>
              </h1>
              <div className="space-y-4">
                <Input 
                  autoFocus
                  placeholder={t`e.g. New York, USA 🗽`}
                  value={formData.location}
                  onChange={handleChange("location")}
                  onKeyDown={handleKeyDown}
                  className="h-14 text-lg"
                />
                <div className="flex justify-start">
                    <Button 
                        variant={formData.location === "Global / Remote" ? "default" : "outline"}
                        onClick={() => {
                            setFormData(prev => ({ ...prev, location: "Global / Remote" }))
                        }}
                    >
                        <Trans>🌍 I operate globally / remote</Trans>
                    </Button>
                </div>
              </div>
            </motion.div>
          )}

          {/* STEP 4: NAME */}
          {step === "name" && (
            <motion.div 
                key="name" 
                initial={{ opacity: 0, y: 10 }} 
                animate={{ opacity: 1, y: 0 }} 
                exit={{ opacity: 0, y: -10 }}
                className="w-full space-y-6"
            >
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
                <Trans>Finally, what is the name of your business? ✨</Trans>
              </h1>
              <Input 
                autoFocus
                placeholder={t`e.g. Acme Innovations 🏷️`}
                value={formData.name}
                onChange={handleChange("name")}
                onKeyDown={handleKeyDown}
                className="h-14 text-lg"
              />
            </motion.div>
          )}

          {/* LOADING STATE */}
          {step === "generating" && (
            <motion.div 
                key="generating" 
                initial={{ opacity: 0, scale: 0.95 }} 
                animate={{ opacity: 1, scale: 1 }} 
                className="flex flex-col items-center justify-center space-y-6 text-center"
            >
              <Loader2 className="h-10 w-10 animate-spin" />
              <div>
                <h2 className="text-xl font-semibold"><Trans>Setting up workspace... 🛠️</Trans></h2>
                <p className="text-muted-foreground text-sm mt-1"><Trans>Populating data for {formData.name}</Trans></p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Footer Container: Progress Bar + Navigation */}
        {step !== "generating" && (
            <div className="w-full mt-10 space-y-6">
                
                {/* Progress Bar */}
                <div className="w-full h-1.5 bg-secondary rounded-full overflow-hidden">
                    <motion.div 
                        className="h-full bg-primary"
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.min(progress, 100)}%` }}
                        transition={{ duration: 0.3 }}
                    />
                </div>

                <motion.div 
                    className="flex items-center justify-between"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.1 }}
                >
                    {step !== "type" ? (
                        <Button variant="ghost" onClick={handleBack}>
                            <ArrowLeft className="mr-2 h-4 w-4" /> <Trans>Back</Trans>
                        </Button>
                    ) : (
                        <div /> /* Spacer */
                    )}
                    
                    {/* Revenue step doesn't usually need a continue button if auto-advance is on, but keeping for consistency as per request */}
                    <Button 
                        size="lg"
                        onClick={step === "name" ? handleSubmit : handleNext}
                        disabled={
                            (step === "type" && !formData.type) ||
                            (step === "location" && !formData.location) ||
                            (step === "name" && !formData.name)
                        }
                    >
                        {step === "name" ? <Trans>Complete Setup</Trans> : <Trans>Continue</Trans>}
                        {step !== "name" && <ArrowRight className="ml-2 h-4 w-4" />}
                    </Button>
                </motion.div>
            </div>
        )}
      </div>
    </div>
  )
}