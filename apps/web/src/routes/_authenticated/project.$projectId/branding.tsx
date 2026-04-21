import { createFileRoute } from "@tanstack/react-router"
import { useCallback, useEffect, useRef, useState } from "react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import {
  Brush,
  Check,
  Circle,
  Palette,
  Sparkles,
  SwatchBook,
  Type,
  Loader2,
} from "lucide-react"

import { SiteWrapper } from "@/components/site-wrapper"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import { useProject } from "@/hooks/use-project"
import { orpc, queryClient } from "@/utils/orpc"
import {
  DEFAULT_BRANDING,
  mergeBrandingWithDefaults,
} from "@sme-suite/editor-content"
import type { Branding, TypeScaleRatio, ButtonStyle } from "@sme-suite/editor-content"

export const Route = createFileRoute("/_authenticated/project/$projectId/branding")({
  component: BrandingPage,
})

type BrandPreset = {
  id: string
  name: string
  mood: string
  branding: Branding
}

const brandPresets: BrandPreset[] = [
  {
    id: "meridian",
    name: "Meridian",
    mood: "Clean, polished, modern",
    branding: {
      colors: { primary: "#1635ff", secondary: "#dbe5ff", accent: "#ff7a59", background: "#f6f8ff", foreground: "#111827" },
      typography: { headingFont: "Inter", bodyFont: "DM Sans", baseSize: 16, typeScale: "balanced" },
      borderRadius: "0.75rem",
      buttonStyle: "gradient",
      spacing: { containerPadding: "2rem", sectionGap: "4rem" },
    },
  },
  {
    id: "atelier",
    name: "Atelier",
    mood: "Editorial, premium, calm",
    branding: {
      colors: { primary: "#6b3f2a", secondary: "#efe4d6", accent: "#c9864a", background: "#fbf6ef", foreground: "#24170f" },
      typography: { headingFont: "Playfair Display", bodyFont: "Lato", baseSize: 16, typeScale: "classic" },
      borderRadius: "0.25rem",
      buttonStyle: "outline",
      spacing: { containerPadding: "2rem", sectionGap: "4rem" },
    },
  },
  {
    id: "northstar",
    name: "Northstar",
    mood: "Bold, direct, high-contrast",
    branding: {
      colors: { primary: "#111111", secondary: "#d9d9d9", accent: "#08b2a5", background: "#f5f5f5", foreground: "#111111" },
      typography: { headingFont: "Space Grotesk", bodyFont: "Inter", baseSize: 16, typeScale: "distinct" },
      borderRadius: "0.5rem",
      buttonStyle: "flat",
      spacing: { containerPadding: "2rem", sectionGap: "4rem" },
    },
  },
  {
    id: "meadow",
    name: "Meadow",
    mood: "Warm, local, approachable",
    branding: {
      colors: { primary: "#1f6d3c", secondary: "#dcefdc", accent: "#e3a63d", background: "#f7fbf4", foreground: "#163020" },
      typography: { headingFont: "Instrument Sans", bodyFont: "Poppins", baseSize: 16, typeScale: "balanced" },
      borderRadius: "1rem",
      buttonStyle: "pill",
      spacing: { containerPadding: "2rem", sectionGap: "4rem" },
    },
  },
]

const FONT_CHOICES = [
  { label: "Inter", value: "Inter" },
  { label: "DM Sans", value: "DM Sans" },
  { label: "Instrument Sans", value: "Instrument Sans" },
  { label: "Space Grotesk", value: "Space Grotesk" },
  { label: "Playfair Display", value: "Playfair Display" },
  { label: "Bricolage Grotesque", value: "Bricolage Grotesque" },
  { label: "Syne", value: "Syne" },
  { label: "Outfit", value: "Outfit" },
  { label: "Poppins", value: "Poppins" },
  { label: "Lato", value: "Lato" },
] as const

const TYPE_SCALE_OPTIONS: { value: TypeScaleRatio; label: string }[] = [
  { value: "compact", label: "Compact" },
  { value: "balanced", label: "Balanced" },
  { value: "classic", label: "Classic" },
  { value: "distinct", label: "Distinct" },
  { value: "bold", label: "Bold" },
]

const BUTTON_STYLE_OPTIONS: { value: ButtonStyle; label: string }[] = [
  { value: "gradient", label: "Gradient" },
  { value: "flat", label: "Flat" },
  { value: "skeuomorphic", label: "3D" },
  { value: "outline", label: "Outline" },
  { value: "pill", label: "Pill" },
]

const RADIUS_OPTIONS = [
  { value: "0", label: "None" },
  { value: "0.25rem", label: "SM" },
  { value: "0.5rem", label: "MD" },
  { value: "0.75rem", label: "LG" },
  { value: "1rem", label: "XL" },
  { value: "1.5rem", label: "2XL" },
  { value: "2rem", label: "Full" },
] as const

function fontStack(font: string): string {
  return `"${font}", system-ui, sans-serif`
}

function isLightColor(hex: string): boolean {
  if (!hex || hex.length < 4) return true
  const cleanHex = hex.startsWith("#") ? hex.slice(1) : hex
  const rgb = parseInt(cleanHex, 16)
  const r = (rgb >> 16) & 0xff
  const g = (rgb >> 8) & 0xff
  const b = rgb & 0xff
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255
  return luminance > 0.5
}

function colorChip(label: string, value: string, onChange: (v: string) => void) {
  const textColor = isLightColor(value) ? "rgba(0,0,0,0.8)" : "rgba(255,255,255,0.9)"
  const mutedTextColor = isLightColor(value) ? "rgba(0,0,0,0.6)" : "rgba(255,255,255,0.7)"

  return (
    <div
      className="relative rounded-2xl border border-border/70 p-3 transition-all cursor-pointer overflow-hidden"
      style={{ backgroundColor: value }}
    >
      <input
        type="color"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="absolute inset-0 size-full opacity-0 cursor-pointer"
        title={`Select ${label.toLowerCase()} color`}
      />
      <div className="flex items-center gap-3">
        <span
          className="size-10 shrink-0 rounded-xl border border-black/10"
          style={{ backgroundColor: value }}
        />
        <div className="min-w-0">
          <p className="text-sm font-medium" style={{ color: mutedTextColor }}>{label}</p>
          <p className="text-xs uppercase tracking-[0.12em]" style={{ color: textColor }}>{value}</p>
        </div>
      </div>
    </div>
  )
}

function BrandingPage() {
  const { data: project, projectId } = useProject()
  const qc = useQueryClient()

  const projectBranding = project?.settings?.branding
  const initialBranding: Branding = projectBranding
    ? mergeBrandingWithDefaults(projectBranding as Record<string, unknown>)
    : DEFAULT_BRANDING

  const [branding, setBranding] = useState<Branding>(initialBranding)
  const [pendingPresetId, setPendingPresetId] = useState<string | null>(null)
  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const lastSavedRef = useRef<string>(JSON.stringify(initialBranding))

  useEffect(() => {
    if (projectBranding) {
      const merged = mergeBrandingWithDefaults(projectBranding as Record<string, unknown>)
      setBranding(merged)
      lastSavedRef.current = JSON.stringify(merged)
    }
  }, [projectBranding])

  const updateBranding = useCallback((partial: Partial<Branding>) => {
    setBranding((prev) => ({ ...prev, ...partial }))
  }, [])

  const updateColors = useCallback((colors: Partial<Branding["colors"]>) => {
    setBranding((prev) => ({ ...prev, colors: { ...prev.colors, ...colors } }))
  }, [])

  const updateTypography = useCallback((typography: Partial<Branding["typography"]>) => {
    setBranding((prev) => ({ ...prev, typography: { ...prev.typography, ...typography } }))
  }, [])

  const updateSpacing = useCallback((spacing: Partial<Branding["spacing"]>) => {
    setBranding((prev) => ({ ...prev, spacing: { ...prev.spacing, ...spacing } }))
  }, [])

  const saveMutation = useMutation({
    mutationFn: async (newBranding: Branding) => {
      const currentProject = project ?? qc.getQueryData(
        orpc.project.getOne.key({ input: { id: projectId } })
      ) as any
      const currentSettings = currentProject?.settings ?? {}
      const updatedSettings = { ...currentSettings, branding: newBranding }

      return await orpc.project.update.call({
        id: projectId,
        settings: updatedSettings as any,
      })
    },
    onSuccess: (data) => {
      lastSavedRef.current = JSON.stringify(branding)
      qc.setQueryData(
        orpc.project.getOne.key({ input: { id: projectId } }),
        data
      )
    },
    onError: (error) => {
      toast.error(`Failed to save branding: ${error.message}`)
    },
  })

  const saveBranding = useCallback(() => {
    const serialized = JSON.stringify(branding)
    if (serialized === lastSavedRef.current) return
    saveMutation.mutate(branding)
  }, [branding, saveMutation])

  useEffect(() => {
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current)
    }
    saveTimeoutRef.current = setTimeout(() => {
      saveBranding()
    }, 2000)

    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current)
      }
    }
  }, [branding, saveBranding])

  const handleApplyPreset = useCallback(() => {
    saveBranding()
    setPendingPresetId(null)
  }, [saveBranding])

  const handlePresetSelect = useCallback((preset: BrandPreset) => {
    setBranding(preset.branding)
    setPendingPresetId(preset.id)
  }, [])

  const activePreset = brandPresets.find(
    (p) =>
      p.branding.colors.primary === branding.colors.primary &&
      p.branding.colors.background === branding.colors.background
  )
  const headlineFontStack = fontStack(branding.typography.headingFont)
  const bodyFontStack = fontStack(branding.typography.bodyFont)
  const radiusClass =
    branding.borderRadius === "0" ? "rounded-sm" :
    branding.borderRadius === "0.25rem" ? "rounded-md" :
    branding.borderRadius === "0.5rem" ? "rounded-xl" :
    branding.borderRadius === "2rem" ? "rounded-[2rem]" : "rounded-2xl"

  return (
    <SiteWrapper title="Branding">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 p-6">
        <section className="overflow-hidden rounded-[2rem] border border-border bg-[linear-gradient(135deg,#fff_0%,#f7f7f2_48%,#f3f0ea_100%)]">
          <div className="grid gap-6 p-6 lg:grid-cols-[1.3fr_0.9fr] lg:p-8">
            <div className="space-y-5">
              <Badge variant="outline" className="rounded-full px-3 py-1 text-[11px] tracking-[0.18em] uppercase">
                Brand Direction
              </Badge>
              <div className="space-y-3">
                <h1 className="max-w-3xl text-3xl font-semibold tracking-tight sm:text-4xl">
                  Give {project?.name || "your project"} a brand system that feels intentional.
                </h1>
                <p className="max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
                  Shape your colors, typography, buttons, and visual rhythm in one place.
                  Changes are saved automatically to your project.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <div className="inline-flex items-center gap-2 rounded-full bg-white/90 px-4 py-2 text-sm shadow-sm ring-1 ring-black/5">
                  <Palette className="size-4 text-muted-foreground" />
                  {activePreset?.name ?? "Custom"}
                </div>
                <div className="inline-flex items-center gap-2 rounded-full bg-white/90 px-4 py-2 text-sm shadow-sm ring-1 ring-black/5">
                  <Type className="size-4 text-muted-foreground" />
                  {branding.typography.headingFont}
                </div>
                <div className="inline-flex items-center gap-2 rounded-full bg-white/90 px-4 py-2 text-sm shadow-sm ring-1 ring-black/5">
                  <Brush className="size-4 text-muted-foreground" />
                  {buttonStyleLabel(branding.buttonStyle)}
                </div>
                {saveMutation.isPending && (
                  <div className="inline-flex items-center gap-2 rounded-full bg-white/90 px-4 py-2 text-sm shadow-sm ring-1 ring-black/5">
                    <Loader2 className="size-4 animate-spin text-muted-foreground" />
                    Saving...
                  </div>
                )}
                {saveMutation.isSuccess && (
                  <div className="inline-flex items-center gap-2 rounded-full bg-white/90 px-4 py-2 text-sm shadow-sm ring-1 ring-black/5 text-green-600">
                    Saved
                  </div>
                )}
              </div>
            </div>

            <div className={`border border-black/8 bg-white/90 p-5 shadow-[0_20px_60px_rgba(0,0,0,0.08)] ${radiusClass}`}>
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Live preview</p>
                  <p className="text-sm font-medium">{activePreset?.mood ?? "Custom theme"}</p>
                </div>
                <div className="flex gap-2">
                  <span className="size-3 rounded-full" style={{ backgroundColor: branding.colors.primary }} />
                  <span className="size-3 rounded-full" style={{ backgroundColor: branding.colors.accent }} />
                  <span className="size-3 rounded-full" style={{ backgroundColor: branding.colors.secondary }} />
                </div>
              </div>
              <Separator className="my-5" />
              <div
                className={`space-y-4 border border-black/6 p-5 ${radiusClass}`}
                style={{
                  backgroundColor: branding.colors.background,
                  color: branding.colors.foreground,
                }}
              >
                <div className="inline-flex items-center gap-2 rounded-full bg-white/80 px-3 py-1 text-xs shadow-sm">
                  <Sparkles className="size-3.5" />
                  Brand snapshot
                </div>
                <div className="space-y-3">
                  <h2
                    className="text-3xl leading-tight font-semibold"
                    style={{ fontFamily: headlineFontStack }}
                  >
                    {project?.name || "Your Brand"}
                  </h2>
                  <p className="max-w-md text-sm leading-6 opacity-80" style={{ fontFamily: bodyFontStack }}>
                    A preview of how your brand will look with these settings.
                  </p>
                </div>
                <div className="flex flex-wrap gap-3 pt-2">
                  <button
                    type="button"
                    className={`px-4 py-2 text-sm font-medium shadow-sm ${radiusClass}`}
                    style={{
                      backgroundColor: branding.colors.primary,
                      color: isLightColor(branding.colors.primary) ? "#000" : "#fff",
                    }}
                  >
                    Book a call
                  </button>
                  <button
                    type="button"
                    className={`border px-4 py-2 text-sm font-medium ${radiusClass}`}
                    style={{
                      borderColor: branding.colors.primary,
                      color: branding.colors.foreground,
                    }}
                  >
                    See our work
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
          <div className="space-y-6">
            <Card className="border border-border/80 bg-white">
              <CardHeader>
                <CardTitle>Colors</CardTitle>
                <CardDescription>
                  Click any swatch to pick a new color. Changes apply live.
                </CardDescription>
              </CardHeader>
              <CardContent className="grid gap-3">
                {colorChip("Primary", branding.colors.primary, (v) => updateColors({ primary: v }))}
                {colorChip("Secondary", branding.colors.secondary, (v) => updateColors({ secondary: v }))}
                {colorChip("Accent", branding.colors.accent, (v) => updateColors({ accent: v }))}
                {colorChip("Background", branding.colors.background, (v) => updateColors({ background: v }))}
                {colorChip("Foreground", branding.colors.foreground, (v) => updateColors({ foreground: v }))}
              </CardContent>
            </Card>

            <Card className="border border-border/80 bg-white">
              <CardHeader>
                <CardTitle>Visual System</CardTitle>
                <CardDescription>
                  Choose typography, button style, corner radius, and spacing.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="grid gap-4 lg:grid-cols-2">
                  <div className="space-y-3">
                    <p className="text-sm font-medium">Headline Font</p>
                    <div className="grid gap-2">
                      {FONT_CHOICES.map((font) => (
                        <button
                          key={`headline-${font.value}`}
                          type="button"
                          onClick={() => updateTypography({ headingFont: font.value })}
                          className={`flex items-center justify-between rounded-2xl border px-4 py-3 text-left transition-colors ${
                            branding.typography.headingFont === font.value
                              ? "border-foreground bg-foreground text-background"
                              : "border-border hover:border-foreground/30"
                          }`}
                        >
                          <span style={{ fontFamily: fontStack(font.value) }}>{font.label}</span>
                          {branding.typography.headingFont === font.value && <Check className="size-4" />}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <p className="text-sm font-medium">Body Font</p>
                    <div className="grid gap-2">
                      {FONT_CHOICES.map((font) => (
                        <button
                          key={`body-${font.value}`}
                          type="button"
                          onClick={() => updateTypography({ bodyFont: font.value })}
                          className={`flex items-center justify-between rounded-2xl border px-4 py-3 text-left transition-colors ${
                            branding.typography.bodyFont === font.value
                              ? "border-foreground bg-foreground text-background"
                              : "border-border hover:border-foreground/30"
                          }`}
                        >
                          <span style={{ fontFamily: fontStack(font.value) }}>{font.label}</span>
                          {branding.typography.bodyFont === font.value && <Check className="size-4" />}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <Separator />

                <div className="space-y-3">
                  <p className="text-sm font-medium">Type Scale</p>
                  <div className="grid gap-3 sm:grid-cols-5">
                    {TYPE_SCALE_OPTIONS.map((option) => (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => updateTypography({ typeScale: option.value })}
                        className={`rounded-2xl border p-4 text-left transition-colors ${
                          branding.typography.typeScale === option.value
                            ? "border-foreground bg-muted"
                            : "border-border hover:border-foreground/30"
                        }`}
                      >
                        <div className="mb-3 flex items-center justify-between">
                          <p className="font-medium">{option.label}</p>
                          {branding.typography.typeScale === option.value ? <Check className="size-4" /> : <Circle className="size-4 text-muted-foreground" />}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <Separator />

                <div className="space-y-3">
                  <p className="text-sm font-medium">Button Style</p>
                  <div className="grid gap-3 sm:grid-cols-5">
                    {BUTTON_STYLE_OPTIONS.map((option) => (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => updateBranding({ buttonStyle: option.value })}
                        className={`rounded-2xl border p-4 text-left transition-colors ${
                          branding.buttonStyle === option.value
                            ? "border-foreground bg-muted"
                            : "border-border hover:border-foreground/30"
                        }`}
                      >
                        <div className="mb-3 flex items-center justify-between">
                          <p className="font-medium">{option.label}</p>
                          {branding.buttonStyle === option.value ? <Check className="size-4" /> : <Circle className="size-4 text-muted-foreground" />}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <Separator />

                <div className="space-y-3">
                  <p className="text-sm font-medium">Corner Radius</p>
                  <div className="grid gap-3 sm:grid-cols-4">
                    {RADIUS_OPTIONS.map((option) => (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => updateBranding({ borderRadius: option.value })}
                        className={`rounded-2xl border p-4 text-left transition-colors ${
                          branding.borderRadius === option.value
                            ? "border-foreground bg-muted"
                            : "border-border hover:border-foreground/30"
                        }`}
                      >
                        <div className="mb-3 flex items-center justify-between">
                          <p className="font-medium">{option.label}</p>
                          {branding.borderRadius === option.value ? <Check className="size-4" /> : <Circle className="size-4 text-muted-foreground" />}
                        </div>
                        <div
                          className="size-6 border-2 border-muted-foreground/30 bg-muted"
                          style={{ borderRadius: option.value }}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <Separator />

                <div className="space-y-3">
                  <p className="text-sm font-medium">Spacing</p>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="space-y-2">
                      <label className="text-sm text-muted-foreground">Container Padding</label>
                      <Input
                        value={branding.spacing.containerPadding}
                        onChange={(e) => updateSpacing({ containerPadding: e.target.value })}
                        className="font-mono"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm text-muted-foreground">Section Gap</label>
                      <Input
                        value={branding.spacing.sectionGap}
                        onChange={(e) => updateSpacing({ sectionGap: e.target.value })}
                        className="font-mono"
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card className="border border-border/80 bg-white">
              <CardHeader>
                <CardTitle>Palette Directions</CardTitle>
                <CardDescription>
                  Pick a starting point, then refine colors and settings above.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {brandPresets.map((preset) => {
                  const isActive = activePreset?.id === preset.id

                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handlePresetSelect(preset)}
                      className={`w-full rounded-[1.5rem] border p-4 text-left transition-colors ${
                        isActive ? "border-foreground bg-muted" : "border-border hover:border-foreground/30"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <p className="font-medium">{preset.name}</p>
                          <p className="mt-1 text-sm text-muted-foreground">{preset.mood}</p>
                        </div>
                        {isActive && <Check className="mt-0.5 size-4 shrink-0" />}
                      </div>
                      <div className="mt-4 grid grid-cols-4 gap-2">
                        {[preset.branding.colors.primary, preset.branding.colors.secondary, preset.branding.colors.accent, preset.branding.colors.background].map((color) => (
                          <span
                            key={`${preset.id}-${color}`}
                            className="h-11 rounded-xl border border-black/8"
                            style={{ backgroundColor: color }}
                          />
                        ))}
                      </div>
                    </button>
                  )
                })}
              </CardContent>
            </Card>

            <Card className="border border-border/80 bg-white">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <SwatchBook className="size-4" />
                  Current Palette
                </CardTitle>
                <CardDescription>
                  The active colors on your brand preview.
                </CardDescription>
              </CardHeader>
              <CardContent className="grid gap-3">
                {colorChip("Primary", branding.colors.primary, (v) => updateColors({ primary: v }))}
                {colorChip("Secondary", branding.colors.secondary, (v) => updateColors({ secondary: v }))}
                {colorChip("Accent", branding.colors.accent, (v) => updateColors({ accent: v }))}
                {colorChip("Canvas", branding.colors.background, (v) => updateColors({ background: v }))}
              </CardContent>
            </Card>

            <Card
              className={`overflow-hidden border-none text-white shadow-[0_18px_60px_rgba(0,0,0,0.16)] ${radiusClass}`}
              style={{
                background: `linear-gradient(135deg, ${branding.colors.primary} 0%, ${branding.colors.accent} 100%)`,
              }}
            >
              <CardHeader>
                <CardTitle>Brand Readiness</CardTitle>
                <CardDescription className="text-white/80">
                  You have the ingredients for a stronger first impression.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="grid gap-3 text-sm">
                  <div className="flex items-center justify-between rounded-2xl bg-white/12 px-4 py-3">
                    <span>Palette direction</span>
                    <Check className="size-4" />
                  </div>
                  <div className="flex items-center justify-between rounded-2xl bg-white/12 px-4 py-3">
                    <span>Typography pairing</span>
                    {branding.typography.headingFont !== branding.typography.bodyFont ? <Check className="size-4" /> : <Circle className="size-4 text-white/40" />}
                  </div>
                  <div className="flex items-center justify-between rounded-2xl bg-white/12 px-4 py-3">
                    <span>Button style & radius</span>
                    <Check className="size-4" />
                  </div>
                </div>
                <Button
                  type="button"
                  variant="secondary"
                  className="w-full rounded-2xl bg-white text-black hover:bg-white/90"
                  onClick={handleApplyPreset}
                  disabled={saveMutation.isPending}
                >
                  {saveMutation.isPending && <Loader2 className="mr-2 size-4 animate-spin" />}
                  Save Branding Now
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </SiteWrapper>
  )
}

function buttonStyleLabel(style: ButtonStyle): string {
  const map: Record<ButtonStyle, string> = {
    gradient: "Gradient",
    flat: "Flat",
    skeuomorphic: "3D",
    outline: "Outline",
    pill: "Pill",
  }
  return map[style]
}