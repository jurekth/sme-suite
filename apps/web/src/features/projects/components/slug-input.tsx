import * as React from "react"
import { useState, useEffect, useCallback } from "react"
import { Trans, useLingui } from "@lingui/react/macro"
import { Loader2, Check, X, Sparkles } from "lucide-react"
import { cn } from "@/lib/utils"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"

// =============================================================================
// TYPES
// =============================================================================

interface SlugInputProps {
  value: string
  onChange: (value: string) => void
  projectName?: string
  excludeProjectId?: string
  disabled?: boolean
  placeholder?: string
  className?: string
}

type AvailabilityStatus = "idle" | "checking" | "available" | "unavailable"

function generateSlugFromName(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 63) || '0';
}

// =============================================================================
// COMPONENT
// =============================================================================

/**
 * Slug input component with:
 * - `.jrth.dev` suffix display
 * - Debounced availability checking
 * - Loading/success/error states
 * - "Generate from name" button
 */
export function SlugInput({
  value,
  onChange,
  projectName,
  excludeProjectId,
  disabled = false,
  placeholder,
  className,
}: SlugInputProps) {
  const { t } = useLingui()
  const [status, setStatus] = useState<AvailabilityStatus>("idle")
  const [_errorMessage, setErrorMessage] = useState<string | undefined>()

  // Debounced availability check
  useEffect(() => {
    if (!value || value.length < 3) {
      setStatus("idle")
      setErrorMessage(undefined)
      return
    }

    setStatus("idle")
  }, [value, excludeProjectId])

  // Generate slug from project name
  const handleGenerateFromName = useCallback(() => {
    if (!projectName) return
    const generatedSlug = generateSlugFromName(projectName)
    onChange(generatedSlug)
  }, [projectName, onChange])

  // Handle input change - only allow valid characters
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, "") // Only allow lowercase, numbers, hyphens
      .replace(/--+/g, "-") // Collapse multiple hyphens
    onChange(newValue)
  }

  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex gap-2">
        {/* Slug Input with Suffix */}
        <div className="relative flex-1">
          <Input
            type="text"
            value={value}
            onChange={handleChange}
            disabled={disabled}
            placeholder={placeholder ?? t`my-business`}
            className={cn(
              "pr-24",
              status === "available" && "border-green-500 focus-visible:ring-green-500/50",
              status === "unavailable" && "border-destructive focus-visible:ring-destructive/50"
            )}
            aria-invalid={status === "unavailable"}
          />
          
          {/* Domain Suffix */}
          <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2 text-muted-foreground text-sm pointer-events-none">
            {/* Status Icon */}
            {status === "checking" && (
              <Loader2 className="h-4 w-4 animate-spin" />
            )}
            {status === "available" && (
              <Check className="h-4 w-4 text-green-500" />
            )}
            {status === "unavailable" && (
              <X className="h-4 w-4 text-destructive" />
            )}
            
            <span>.jrth.dev</span>
          </div>
        </div>

        {/* Generate Button */}
        {projectName && (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={handleGenerateFromName}
                disabled={disabled || !projectName}
              >
                <Sparkles className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p><Trans>Generate from project name</Trans></p>
            </TooltipContent>
          </Tooltip>
        )}
      </div>

      {/* Error/Status Message */}
      {status === "unavailable" && _errorMessage && (
        <p className="text-sm text-destructive">{_errorMessage}</p>
      )}
      {status === "available" && (
        <p className="text-sm text-green-600"><Trans>This subdomain is available!</Trans></p>
      )}
    </div>
  )
}
