import { createFileRoute } from "@tanstack/react-router"
import { useState } from "react"
import {
  Brush,
  Check,
  Circle,
  Palette,
  Sparkles,
  SwatchBook,
  Type,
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
import { Textarea } from "@/components/ui/textarea"
import { useProject } from "@/hooks/use-project"

export const Route = createFileRoute("/_authenticated/project/$projectId/branding")({
  component: BrandingPage,
})

type FontChoice = {
  label: string
  value: string
  stack: string
}

type BrandPreset = {
  id: string
  name: string
  mood: string
  primary: string
  secondary: string
  accent: string
  background: string
  foreground: string
}

const fontChoices: FontChoice[] = [
  { label: "Satoshi", value: "Satoshi", stack: "Satoshi, system-ui, sans-serif" },
  { label: "DM Sans", value: "DM Sans", stack: "\"DM Sans\", system-ui, sans-serif" },
  { label: "Outfit", value: "Outfit", stack: "Outfit, system-ui, sans-serif" },
  { label: "Playfair", value: "Playfair Display", stack: "\"Playfair Display\", Georgia, serif" },
  { label: "Space Mono", value: "Space Mono", stack: "\"Space Mono\", monospace" },
]

const brandPresets: BrandPreset[] = [
  {
    id: "meridian",
    name: "Meridian",
    mood: "Clean, polished, modern",
    primary: "#1635ff",
    secondary: "#dbe5ff",
    accent: "#ff7a59",
    background: "#f6f8ff",
    foreground: "#111827",
  },
  {
    id: "atelier",
    name: "Atelier",
    mood: "Editorial, premium, calm",
    primary: "#6b3f2a",
    secondary: "#efe4d6",
    accent: "#c9864a",
    background: "#fbf6ef",
    foreground: "#24170f",
  },
  {
    id: "northstar",
    name: "Northstar",
    mood: "Bold, direct, high-contrast",
    primary: "#111111",
    secondary: "#d9d9d9",
    accent: "#08b2a5",
    background: "#f5f5f5",
    foreground: "#111111",
  },
  {
    id: "meadow",
    name: "Meadow",
    mood: "Warm, local, approachable",
    primary: "#1f6d3c",
    secondary: "#dcefdc",
    accent: "#e3a63d",
    background: "#f7fbf4",
    foreground: "#163020",
  },
]

function colorChip(label: string, value: string) {
  return (
    <div className="rounded-2xl border border-border/70 bg-background/70 p-3">
      <div className="flex items-center gap-3">
        <span
          className="size-10 rounded-xl border border-black/10"
          style={{ backgroundColor: value }}
        />
        <div className="min-w-0">
          <p className="text-sm font-medium">{label}</p>
          <p className="text-xs text-muted-foreground uppercase tracking-[0.12em]">{value}</p>
        </div>
      </div>
    </div>
  )
}

function BrandingPage() {
  const { data: project } = useProject()

  const [selectedPresetId, setSelectedPresetId] = useState(brandPresets[0].id)
  const [brandName, setBrandName] = useState(project.name || "Studio North")
  const [tagline, setTagline] = useState("Designing a sharper first impression for every customer.")
  const [voice, setVoice] = useState("Clear, confident, local-first, and a little bold.")
  const [mission, setMission] = useState(
    "We help small businesses look established, memorable, and ready to earn trust online.",
  )
  const [headlineFont, setHeadlineFont] = useState(fontChoices[0].value)
  const [bodyFont, setBodyFont] = useState(fontChoices[1].value)
  const [shape, setShape] = useState<"soft" | "balanced" | "sharp">("balanced")

  const selectedPreset =
    brandPresets.find((preset) => preset.id === selectedPresetId) ?? brandPresets[0]
  const headlineFontStack =
    fontChoices.find((font) => font.value === headlineFont)?.stack ?? fontChoices[0].stack
  const bodyFontStack =
    fontChoices.find((font) => font.value === bodyFont)?.stack ?? fontChoices[1].stack
  const radiusClass =
    shape === "soft" ? "rounded-[2rem]" : shape === "sharp" ? "rounded-sm" : "rounded-2xl"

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
                  Give {project.name || "your project"} a brand system that feels intentional.
                </h1>
                <p className="max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
                  Shape your tone, colors, typography, and visual rhythm in one place.
                  This page is set up as a practical branding workspace, not a demo gallery.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <div className="inline-flex items-center gap-2 rounded-full bg-white/90 px-4 py-2 text-sm shadow-sm ring-1 ring-black/5">
                  <Palette className="size-4 text-muted-foreground" />
                  {selectedPreset.name}
                </div>
                <div className="inline-flex items-center gap-2 rounded-full bg-white/90 px-4 py-2 text-sm shadow-sm ring-1 ring-black/5">
                  <Type className="size-4 text-muted-foreground" />
                  {headlineFont}
                </div>
                <div className="inline-flex items-center gap-2 rounded-full bg-white/90 px-4 py-2 text-sm shadow-sm ring-1 ring-black/5">
                  <Brush className="size-4 text-muted-foreground" />
                  {shape === "soft" ? "Soft edges" : shape === "sharp" ? "Sharp edges" : "Balanced edges"}
                </div>
              </div>
            </div>

            <div className={`border border-black/8 bg-white/90 p-5 shadow-[0_20px_60px_rgba(0,0,0,0.08)] ${radiusClass}`}>
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Live preview</p>
                  <p className="text-sm font-medium">{selectedPreset.mood}</p>
                </div>
                <div className="flex gap-2">
                  <span className="size-3 rounded-full" style={{ backgroundColor: selectedPreset.primary }} />
                  <span className="size-3 rounded-full" style={{ backgroundColor: selectedPreset.accent }} />
                  <span className="size-3 rounded-full" style={{ backgroundColor: selectedPreset.secondary }} />
                </div>
              </div>
              <Separator className="my-5" />
              <div
                className={`space-y-4 border border-black/6 p-5 ${radiusClass}`}
                style={{
                  backgroundColor: selectedPreset.background,
                  color: selectedPreset.foreground,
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
                    {brandName}
                  </h2>
                  <p className="max-w-md text-sm leading-6 opacity-80" style={{ fontFamily: bodyFontStack }}>
                    {tagline}
                  </p>
                </div>
                <div className="flex flex-wrap gap-3 pt-2">
                  <button
                    type="button"
                    className={`px-4 py-2 text-sm font-medium shadow-sm ${radiusClass}`}
                    style={{
                      backgroundColor: selectedPreset.primary,
                      color: "#ffffff",
                    }}
                  >
                    Book a call
                  </button>
                  <button
                    type="button"
                    className={`border px-4 py-2 text-sm font-medium ${radiusClass}`}
                    style={{
                      borderColor: selectedPreset.primary,
                      color: selectedPreset.foreground,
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
                <CardTitle>Brand Basics</CardTitle>
                <CardDescription>
                  Start with the identity your customers should remember.
                </CardDescription>
              </CardHeader>
              <CardContent className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2 sm:col-span-2">
                  <label className="text-sm font-medium">Brand Name</label>
                  <Input value={brandName} onChange={(event) => setBrandName(event.target.value)} />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <label className="text-sm font-medium">Tagline</label>
                  <Input value={tagline} onChange={(event) => setTagline(event.target.value)} />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <label className="text-sm font-medium">Brand Voice</label>
                  <Textarea value={voice} onChange={(event) => setVoice(event.target.value)} />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <label className="text-sm font-medium">Positioning Statement</label>
                  <Textarea value={mission} onChange={(event) => setMission(event.target.value)} />
                </div>
              </CardContent>
            </Card>

            <Card className="border border-border/80 bg-white">
              <CardHeader>
                <CardTitle>Visual System</CardTitle>
                <CardDescription>
                  Choose the way your typography and surfaces should feel.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="grid gap-4 lg:grid-cols-2">
                  <div className="space-y-3">
                    <p className="text-sm font-medium">Headline Font</p>
                    <div className="grid gap-2">
                      {fontChoices.map((font) => (
                        <button
                          key={`headline-${font.value}`}
                          type="button"
                          onClick={() => setHeadlineFont(font.value)}
                          className={`flex items-center justify-between rounded-2xl border px-4 py-3 text-left transition-colors ${
                            headlineFont === font.value
                              ? "border-foreground bg-foreground text-background"
                              : "border-border hover:border-foreground/30"
                          }`}
                        >
                          <span style={{ fontFamily: font.stack }}>{font.label}</span>
                          {headlineFont === font.value && <Check className="size-4" />}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <p className="text-sm font-medium">Body Font</p>
                    <div className="grid gap-2">
                      {fontChoices.map((font) => (
                        <button
                          key={`body-${font.value}`}
                          type="button"
                          onClick={() => setBodyFont(font.value)}
                          className={`flex items-center justify-between rounded-2xl border px-4 py-3 text-left transition-colors ${
                            bodyFont === font.value
                              ? "border-foreground bg-foreground text-background"
                              : "border-border hover:border-foreground/30"
                          }`}
                        >
                          <span style={{ fontFamily: font.stack }}>{font.label}</span>
                          {bodyFont === font.value && <Check className="size-4" />}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <Separator />

                <div className="space-y-3">
                  <p className="text-sm font-medium">Shape Language</p>
                  <div className="grid gap-3 sm:grid-cols-3">
                    {[
                      { value: "soft" as const, title: "Soft", note: "Friendly, rounded, welcoming" },
                      { value: "balanced" as const, title: "Balanced", note: "Modern, flexible, steady" },
                      { value: "sharp" as const, title: "Sharp", note: "Editorial, direct, structured" },
                    ].map((option) => (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => setShape(option.value)}
                        className={`rounded-2xl border p-4 text-left transition-colors ${
                          shape === option.value
                            ? "border-foreground bg-muted"
                            : "border-border hover:border-foreground/30"
                        }`}
                      >
                        <div className="mb-3 flex items-center justify-between">
                          <p className="font-medium">{option.title}</p>
                          {shape === option.value ? <Check className="size-4" /> : <Circle className="size-4 text-muted-foreground" />}
                        </div>
                        <p className="text-sm text-muted-foreground">{option.note}</p>
                      </button>
                    ))}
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
                  Pick a starting point, then refine it later in your actual theme controls.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {brandPresets.map((preset) => {
                  const isActive = preset.id === selectedPresetId

                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setSelectedPresetId(preset.id)}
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
                        {[preset.primary, preset.secondary, preset.accent, preset.background].map((color) => (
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
                  The selected direction for your current brand preview.
                </CardDescription>
              </CardHeader>
              <CardContent className="grid gap-3">
                {colorChip("Primary", selectedPreset.primary)}
                {colorChip("Secondary", selectedPreset.secondary)}
                {colorChip("Accent", selectedPreset.accent)}
                {colorChip("Canvas", selectedPreset.background)}
              </CardContent>
            </Card>

            <Card
              className={`overflow-hidden border-none text-white shadow-[0_18px_60px_rgba(0,0,0,0.16)] ${radiusClass}`}
              style={{
                background: `linear-gradient(135deg, ${selectedPreset.primary} 0%, ${selectedPreset.accent} 100%)`,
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
                    <span>Name + tagline</span>
                    <Check className="size-4" />
                  </div>
                  <div className="flex items-center justify-between rounded-2xl bg-white/12 px-4 py-3">
                    <span>Palette direction</span>
                    <Check className="size-4" />
                  </div>
                  <div className="flex items-center justify-between rounded-2xl bg-white/12 px-4 py-3">
                    <span>Typography pairing</span>
                    <Check className="size-4" />
                  </div>
                </div>
                <Button
                  type="button"
                  variant="secondary"
                  className="w-full rounded-2xl bg-white text-black hover:bg-white/90"
                >
                  Apply This Direction
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </SiteWrapper>
  )
}
