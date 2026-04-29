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


function BrandingPage() {
  const { data: project, projectId } = useProject()


  return (
    <SiteWrapper title="Branding">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 p-6">
        <section className="overflow-hidden rounded-[2rem] border border-border bg-[linear-gradient(135deg,#fff_0%,#f7f7f2_48%,#f3f0ea_100%)]">
          <Card>
            <CardHeader>
              <CardTitle>Branding</CardTitle>
              <CardDescription>
                Customize your brand's colors, typography, and button styles.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Separator />
            </CardContent>
          </Card>
        </section>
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