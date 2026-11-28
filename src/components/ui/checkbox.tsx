/**
 * Checkbox: coded from the Figma component "Svitzer check box" (Figma file "COAST", node 64:907).
 * Needs tokens.css (imported in index.css) for colors, radius, shadows and font.
 *
 * Figma property  →  prop
 *   Size     sm | md                                   → size (16 / 20 px box)
 *   Variant  Primary | Warning | destructive           → tone ("default" | "warning" | "destructive")
 *   category Default | OnWatch | OffWatch | Agency | … → category (Primary only; tints the box)
 *   State    Unchecked | Checked | Indeterminate       → checked / defaultChecked, indeterminate
 *            Hover | Focus | Checked Focus             → real browser states
 *            Disabled Unchecked | Disabled Checked     → disabled
 *   Label, Sub text, message (+ warning message text) → label, subText, message
 *
 * It's a native <input type="checkbox">, so forms, keyboard and screen readers work as usual.
 */
import * as React from "react"
import { Check, Minus, OctagonAlert, TriangleAlert } from "lucide-react"

import { cn } from "@/lib/utils"

const CATEGORY_BG = {
  "on-watch": "bg-(--shift-slot-on-watch-bg)",
  "off-watch": "bg-(--shift-slot-off-watch-bg)",
  agency: "bg-(--shift-slot-ct-agency-bg)",
  "ring-fence": "bg-(--shift-slot-ct-ring-fence-bg)",
  fts: "bg-(--shift-slot-ct-fts-bg)",
  ppt: "bg-(--shift-slot-ct-ppt-bg)",
  permanent: "bg-(--shift-slot-ct-permanent-bg)",
  casual: "bg-(--shift-slot-ct-casual-bg)",
  leave: "bg-(--shift-slot-ct-leave-bg)",
  temporary: "bg-(--shift-slot-ct-temporary-bg)",
  annually: "bg-(--shift-slot-ct-annually-bg)",
} as const

type CheckboxCategory = keyof typeof CATEGORY_BG
type CheckboxTone = "default" | "warning" | "destructive"
type CheckboxSize = "sm" | "md"

/** Category names as they appear in Figma, in Figma order. */
const CHECKBOX_CATEGORIES: readonly (readonly [CheckboxCategory, string])[] = [
  ["on-watch", "On Watch"],
  ["off-watch", "Off Watch"],
  ["agency", "Agency"],
  ["ring-fence", "Ring Fence"],
  ["fts", "FTS"],
  ["ppt", "PPT"],
  ["permanent", "Permanent"],
  ["casual", "Casual"],
  ["leave", "Leave in running"],
  ["temporary", "Temporary"],
  ["annually", "Annually"],
]

const BOX_BASE = [
  "peer col-start-1 row-start-1 shrink-0 cursor-pointer appearance-none",
  "rounded-(--radius-4) border outline-none",
  // Figma: resting shadow (checkbox/shadow-xs), focus shadow (shadow/sm with shadow/accent)
  "shadow-(--checkbox-shadow) focus-visible:shadow-(--focus-shadow-sm)",
  "transition-[background-color,border-color,box-shadow] duration-150",
  "disabled:cursor-not-allowed disabled:opacity-50",
].join(" ")

const BOX_SIZE: Record<CheckboxSize, string> = { sm: "size-4", md: "size-5" }
const BOX_WIDTH: Record<CheckboxSize, string> = { sm: "w-4", md: "w-5" }

const BOX_TONE: Record<CheckboxTone, string> = {
  // Unchecked: input border. Hover/Focus: ring border + secondary/10 fill. Checked/Indeterminate: primary.
  default: [
    "border-input",
    "enabled:not-checked:not-indeterminate:hover:border-ring enabled:not-checked:not-indeterminate:hover:bg-(--opacity-secondary-10)",
    "not-checked:not-indeterminate:focus-visible:border-ring not-checked:not-indeterminate:focus-visible:bg-(--opacity-secondary-10)",
    "checked:border-primary checked:bg-primary indeterminate:border-primary indeterminate:bg-primary",
  ].join(" "),
  // Border stays in the tone color in every state
  warning: [
    "border-warning",
    "enabled:not-checked:not-indeterminate:hover:bg-(--opacity-secondary-10)",
    "not-checked:not-indeterminate:focus-visible:bg-(--opacity-secondary-10)",
    "checked:bg-warning indeterminate:bg-warning",
  ].join(" "),
  destructive: [
    "border-destructive",
    "enabled:not-checked:not-indeterminate:hover:bg-(--opacity-secondary-10)",
    "not-checked:not-indeterminate:focus-visible:bg-(--opacity-secondary-10)",
    "checked:bg-destructive indeterminate:bg-destructive",
  ].join(" "),
}

// Categories keep their tinted background when checked; hover and focus show the ring border
const BOX_CATEGORY_STATES = "border-input enabled:hover:border-ring focus-visible:border-ring"

const MARK_BASE = "pointer-events-none col-start-1 row-start-1 peer-disabled:opacity-50"
const MARK_SIZE: Record<CheckboxSize, string> = { sm: "size-2.5", md: "size-3" }

const MESSAGE_ICON = { warning: TriangleAlert, destructive: OctagonAlert } as const
const MESSAGE_COLOR = { warning: "text-warning", destructive: "text-destructive" } as const
const MESSAGE_ICON_SIZE: Record<CheckboxSize, string> = { sm: "size-3", md: "size-3.5" }

type CheckboxProps = Omit<React.ComponentProps<"input">, "size" | "type"> & {
  size?: CheckboxSize
  tone?: CheckboxTone
  /** Shift-slot category (Figma "category"). Only used with tone="default". */
  category?: CheckboxCategory
  /** Shows the dash (Figma State=Indeterminate). */
  indeterminate?: boolean
  /** Text next to the box (Figma: Label). */
  label?: React.ReactNode
  /** Smaller text under the label (Figma: Sub text). */
  subText?: React.ReactNode
  /** Line under the checkbox; gets a warning or error icon with tone="warning" / "destructive" (Figma: message). */
  message?: React.ReactNode
  /** Classes for the outer wrapper. `className` goes to the <input> itself. */
  containerClassName?: string
}

function Checkbox({
  size = "sm",
  tone = "default",
  category,
  indeterminate = false,
  label,
  subText,
  message,
  className,
  containerClassName,
  disabled,
  id,
  ref,
  ...props
}: CheckboxProps) {
  const inputRef = React.useRef<HTMLInputElement>(null)
  React.useImperativeHandle(ref, () => inputRef.current as HTMLInputElement)
  React.useEffect(() => {
    if (inputRef.current) inputRef.current.indeterminate = indeterminate
  }, [indeterminate])

  const autoId = React.useId()
  const inputId = id ?? autoId
  const messageId = message ? `${inputId}-message` : undefined
  const tint = tone === "default" ? category : undefined
  const MessageIcon = tone === "default" ? null : MESSAGE_ICON[tone]
  const messageColor = tone === "default" ? undefined : MESSAGE_COLOR[tone]
  const markColor = tint ? "text-primary" : "text-(--checkbox-primary-foreground)"

  return (
    <div data-slot="checkbox" className={cn("inline-flex flex-col gap-1.5", containerClassName)}>
      <label
        htmlFor={inputId}
        className={cn("inline-flex items-start gap-3", disabled ? "cursor-not-allowed" : "cursor-pointer")}
      >
        <span className="inline-grid shrink-0 place-items-center">
          <input
            id={inputId}
            ref={inputRef}
            type="checkbox"
            disabled={disabled}
            aria-invalid={tone === "destructive" || undefined}
            aria-describedby={messageId}
            className={cn(
              BOX_BASE,
              BOX_SIZE[size],
              tint ? cn(CATEGORY_BG[tint], BOX_CATEGORY_STATES) : BOX_TONE[tone],
              className
            )}
            {...props}
          />
          <Check
            aria-hidden="true"
            strokeWidth={3}
            className={cn(MARK_BASE, MARK_SIZE[size], markColor, "hidden peer-checked:block peer-indeterminate:hidden")}
          />
          <Minus
            aria-hidden="true"
            strokeWidth={3}
            className={cn(MARK_BASE, MARK_SIZE[size], markColor, "hidden peer-indeterminate:block")}
          />
        </span>

        {(label || subText) && (
          <span className={cn("flex min-w-0 flex-col gap-[3px]", disabled && "opacity-50")}>
            {label && (
              <span
                className={cn("text-sm font-medium text-field-foreground", size === "sm" ? "leading-4" : "leading-5")}
              >
                {label}
              </span>
            )}
            {subText && <span className="text-xs leading-4 text-(--checkbox-muted-foreground)">{subText}</span>}
          </span>
        )}
      </label>

      {message && (
        <p id={messageId} className={cn("flex items-center gap-3", disabled && "opacity-50")}>
          <span className={cn("inline-flex shrink-0 justify-center", BOX_WIDTH[size])}>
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

export { Checkbox, CHECKBOX_CATEGORIES }
export type { CheckboxProps, CheckboxCategory, CheckboxTone, CheckboxSize }
