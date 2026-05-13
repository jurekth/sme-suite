import * as React from "react"

import { cn } from "@/lib/utils"

type TextareaProps = React.ComponentProps<"textarea"> & {
  autoResize?: boolean
}

function resizeTextarea(textarea: HTMLTextAreaElement) {
  textarea.style.height = "auto"

  const computedStyle = window.getComputedStyle(textarea)
  const maxHeight = Number.parseFloat(computedStyle.maxHeight)
  const isBorderBox = computedStyle.boxSizing === "border-box"
  const borderOffset = isBorderBox ? textarea.offsetHeight - textarea.clientHeight : 0
  const scrollHeight = textarea.scrollHeight + borderOffset
  const nextHeight = Number.isFinite(maxHeight) ? Math.min(scrollHeight, maxHeight) : scrollHeight

  textarea.style.height = `${nextHeight}px`
  textarea.style.overflowY = scrollHeight > nextHeight ? "auto" : "hidden"
}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { autoResize = false, className, onInput, value, ...props },
  ref,
) {
  const textareaRef = React.useRef<HTMLTextAreaElement | null>(null)

  React.useImperativeHandle(ref, () => textareaRef.current as HTMLTextAreaElement)

  React.useLayoutEffect(() => {
    if (!autoResize || !textareaRef.current) return
    resizeTextarea(textareaRef.current)
  }, [autoResize, value])

  return (
    <textarea
      ref={textareaRef}
      data-slot="textarea"
      className={cn(
        "w-full rounded-2xl bg-neutral-200 p-3 text-sm placeholder:text-neutral-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400/40 disabled:cursor-not-allowed disabled:opacity-60",
        autoResize && "resize-none",
        className
      )}
      value={value}
      onInput={(event) => {
        if (autoResize) resizeTextarea(event.currentTarget)
        onInput?.(event)
      }}
      {...props}
    />
  )
})

export { Textarea }
