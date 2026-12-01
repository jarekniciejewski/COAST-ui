/**
 * Radio: coded from the Figma component "Svitzer radio button" (Figma file "COAST", node 89:168).
 * Needs tokens.css (imported in index.css) for colors, shadows and font.
 *
 * Figma property  →  prop
 *   size     sm | md                                     → size (16 / 20 px circle)
 *   status   default | warning | destructive             → tone
 *   checked  false | true                                → checked / defaultChecked (or a click)
 *   disabled false | true                                → disabled
 *   state    Default | Hover | Focus | Pressed | Inactive → real browser states
 *   label, sublabel (showLabel, showSublabel)            → label, subText
 *   warning row ("Bottom Left label")                    → message
 *
 * It's a native <input type="radio">: give every radio in a group the same `name`,
 * and the browser handles arrow keys, forms and screen readers.
 */
import * as React from "react"
import { OctagonAlert, TriangleAlert } from "lucide-react"

import { cn } from "@/lib/utils"

type RadioTone = "default" | "warning" | "destructive"
type RadioSize = "sm" | "md"

const CIRCLE_BASE = [
  "peer col-start-1 row-start-1 shrink-0 cursor-pointer appearance-none rounded-full border bg-background outline-none",
  // Figma: Hover and Focus add the secondary/10 tint; Focus adds shadow/sm (shadow/accent)
  "enabled:not-checked:hover:bg-(--opacity-secondary-10) focus-visible:bg-(--opacity-secondary-10)",
  "focus-visible:shadow-(--focus-shadow-sm)",
  "transition-[background-color,border-color,box-shadow] duration-150",
  // Figma: Inactive / Inactive Pressed
  "disabled:cursor-not-allowed disabled:border-input",
].join(" ")

const CIRCLE_SIZE: Record<RadioSize, string> = { sm: "size-4", md: "size-5" }
const CIRCLE_WIDTH: Record<RadioSize, string> = { sm: "w-4", md: "w-5" }

const CIRCLE_TONE: Record<RadioTone, string> = {
  default: "border-primary enabled:hover:border-ring",
  warning: "border-warning",
  destructive: "border-destructive",
}

const DOT_BASE = "pointer-events-none col-start-1 row-start-1 hidden rounded-full peer-checked:block peer-disabled:bg-input"
const DOT_SIZE: Record<RadioSize, string> = { sm: "size-2", md: "size-3" }
const DOT_TONE: Record<RadioTone, string> = {
  default: "bg-primary",
  warning: "bg-warning",
  destructive: "bg-destructive",
}

const MESSAGE_ICON = { warning: TriangleAlert, destructive: OctagonAlert } as const
const MESSAGE_COLOR = { warning: "text-warning", destructive: "text-destructive" } as const
const MESSAGE_ICON_SIZE: Record<RadioSize, string> = { sm: "size-3", md: "size-3.5" }

type RadioProps = Omit<React.ComponentProps<"input">, "size" | "type"> & {
  size?: RadioSize
  tone?: RadioTone
  /** Text next to the circle (Figma: label). */
  label?: React.ReactNode
  /** Smaller text under the label (Figma: sublabel). */
  subText?: React.ReactNode
  /** Line under the radio; gets a warning or error icon with tone="warning" / "destructive" (Figma: warning row). */
  message?: React.ReactNode
  /** Classes for the outer wrapper. `className` goes to the <input> itself. */
  containerClassName?: string
}

function Radio({
  size = "sm",
  tone = "default",
  label,
  subText,
  message,
  className,
  containerClassName,
  disabled,
  id,
  ...props
}: RadioProps) {
  const autoId = React.useId()
  const inputId = id ?? autoId
  const messageId = message ? `${inputId}-message` : undefined
  const MessageIcon = tone === "default" ? null : MESSAGE_ICON[tone]
  const messageColor = tone === "default" ? undefined : MESSAGE_COLOR[tone]

  return (
    <div data-slot="radio" className={cn("inline-flex flex-col gap-[3px]", containerClassName)}>
      <label
        htmlFor={inputId}
        className={cn("inline-flex items-start gap-2.5", disabled ? "cursor-not-allowed" : "cursor-pointer")}
      >
        <span className="inline-grid shrink-0 place-items-center">
          <input
            id={inputId}
            type="radio"
            disabled={disabled}
            aria-invalid={tone === "destructive" || undefined}
            aria-describedby={messageId}
            className={cn(CIRCLE_BASE, CIRCLE_SIZE[size], CIRCLE_TONE[tone], className)}
            {...props}
          />
          <span aria-hidden="true" className={cn(DOT_BASE, DOT_SIZE[size], DOT_TONE[tone])} />
        </span>

        {(label || subText) && (
          <span className={cn("flex min-w-0 flex-col", disabled && "opacity-50")}>
            {label && (
              <span
                className={cn("text-sm font-medium text-field-foreground", size === "sm" ? "leading-4" : "leading-5")}
              >
                {label}
              </span>
            )}
            {subText && <span className="text-xs leading-4 text-muted-foreground">{subText}</span>}
          </span>
        )}
      </label>

      {message && (
        <p id={messageId} className={cn("flex items-center gap-2.5", disabled && "opacity-50")}>
          <span className={cn("inline-flex shrink-0 justify-center", CIRCLE_WIDTH[size])}>
            {MessageIcon && (
              <MessageIcon aria-hidden="true" strokeWidth={1.5} className={cn(MESSAGE_ICON_SIZE[size], messageColor)} />
            )}
          </span>
          <span className="text-xs leading-4 text-field-foreground/80">{message}</span>
        </p>
      )}
    </div>
  )
}

type RadioGroupProps = React.ComponentProps<"div"> & {
  /** Lay the options out in a row instead of a column. */
  orientation?: "vertical" | "horizontal"
}

/** Wraps a set of radios so screen readers announce them as one group. Pass `aria-label` or `aria-labelledby`. */
function RadioGroup({ orientation = "vertical", className, ...props }: RadioGroupProps) {
  return (
    <div
      role="radiogroup"
      aria-orientation={orientation}
      className={cn("flex", orientation === "vertical" ? "flex-col gap-3" : "flex-wrap gap-6", className)}
      {...props}
    />
  )
}

export { Radio, RadioGroup }
export type { RadioProps, RadioGroupProps, RadioTone, RadioSize }
