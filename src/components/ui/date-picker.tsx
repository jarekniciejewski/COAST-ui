/**
 * DatePicker: coded from the Figma component "Switzer_date_picker_elements" (Figma file "COAST", node 100:1978),
 * the date field that opens the Calendar (Svitzer_date_picker).
 * Needs tokens.css (imported in index.css) for colors, radius, shadows and font.
 *
 * Figma property  →  prop
 *   Size      md | sm                                   → size (36 / 32 px field)
 *   State     Default | Warning | Error                 → status ("default" | "warning" | "error")
 *             Focus, Warning_Focus, Error_Focus         → real browser focus
 *             Disabled                                  → disabled
 *   Variants  Inactive | Active                         → placeholder vs. a picked date
 *   Top, Top left label, Top right label                → label, topRightLabel
 *   Bottom, Bottom left label (+ status icon), Bottom right label → helperText, bottomRightLabel
 *
 * Type a date as dd/mm/yyyy (a range as dd/mm/yyyy - dd/mm/yyyy), or open the calendar
 * with the calendar button. Escape or a click outside closes it.
 */
import * as React from "react"
import { cva } from "class-variance-authority"
import { CalendarDays, OctagonAlert, TriangleAlert } from "lucide-react"

import { Calendar, formatDate, parseDate, type DateRange } from "@/components/ui/calendar"
import { IconButton } from "@/components/ui/icon-button"
import { cn } from "@/lib/utils"

const fieldVariants = cva(
  [
    "flex w-full min-w-0 items-center gap-2 rounded-md border bg-background pr-1 pl-3",
    "text-sm leading-5 font-normal",
    // resting shadow (Figma: shadow/xs), replaced by the 3px focus ring
    "shadow-[0_1px_3px_var(--shadow-xs)] transition-[border-color,box-shadow] duration-150",
    "focus-within:shadow-none focus-within:ring-3",
  ].join(" "),
  {
    variants: {
      size: {
        sm: "h-8", // Figma: 32px
        md: "h-9", // Figma: 36px
      },
      status: {
        default: "border-border-muted focus-within:border-ring focus-within:ring-ring-shadow",
        warning: "border-warning focus-within:ring-warning-ring",
        error: "border-destructive focus-within:ring-destructive-ring",
      },
      disabled: {
        true: "cursor-not-allowed border-input bg-muted shadow-none",
        false: "",
      },
    },
    defaultVariants: { size: "md", status: "default", disabled: false },
  }
)

type DatePickerBaseProps = {
  /** Text above the field (Figma: Top left label). */
  label?: React.ReactNode
  /** Small text above the field, on the right (Figma: Top right label). */
  topRightLabel?: React.ReactNode
  /** Text below the field (Figma: Bottom left label). Gets a status icon when `status` is set. */
  helperText?: React.ReactNode
  /** Small text below the field, on the right (Figma: Bottom right label). */
  bottomRightLabel?: React.ReactNode
  size?: "sm" | "md"
  status?: "default" | "warning" | "error"
  disabled?: boolean
  placeholder?: string
  /** One month (Basic) or two (Wide) in the calendar. */
  numberOfMonths?: 1 | 2
  /** Show Clear and Today under the calendar (Figma: Buttons). */
  showButtons?: boolean
  /** Return true for days that can't be picked. */
  disabledDays?: (date: Date) => boolean
  id?: string
  name?: string
  className?: string
}

type DatePickerSingleProps = DatePickerBaseProps & {
  mode?: "single"
  /** The picked day. Pass `null` for an empty controlled field. */
  value?: Date | null
  defaultValue?: Date
  onChange?: (date: Date | undefined) => void
}

type DatePickerRangeProps = DatePickerBaseProps & {
  mode: "range"
  /** The picked range. Pass `null` for an empty controlled field. */
  value?: DateRange | null
  defaultValue?: DateRange
  onChange?: (range: DateRange | undefined) => void
}

type DatePickerProps = DatePickerSingleProps | DatePickerRangeProps

const STATUS_ICON = { warning: TriangleAlert, error: OctagonAlert } as const
const STATUS_COLOR = { warning: "text-warning", error: "text-destructive" } as const
// Figma: the warning icon is 12px, the error icon 14px
const STATUS_ICON_SIZE = { warning: "size-3", error: "size-3.5" } as const

const toText = (value: Date | DateRange | undefined, range: boolean) => {
  if (!value) return ""
  if (!range) return formatDate(value as Date)
  const r = value as DateRange
  if (!r.from) return ""
  return r.to ? `${formatDate(r.from)} - ${formatDate(r.to)}` : `${formatDate(r.from)} - `
}

function DatePicker(props: DatePickerProps) {
  const {
    label,
    topRightLabel,
    helperText,
    bottomRightLabel,
    size = "md",
    status = "default",
    disabled = false,
    numberOfMonths = 1,
    showButtons = true,
    disabledDays,
    id,
    name,
    className,
  } = props
  const isRange = props.mode === "range"
  const placeholder = props.placeholder ?? (isRange ? "dd/mm/yyyy - dd/mm/yyyy" : "dd/mm/yyyy")

  // Value: controlled when `value` is passed (null = empty), otherwise kept here
  const [own, setOwn] = React.useState<Date | DateRange | undefined>(props.defaultValue)
  const value: Date | DateRange | undefined = props.value === undefined ? own : (props.value ?? undefined)

  const autoId = React.useId()
  const inputId = id ?? autoId
  const helperId = `${inputId}-helper`
  const [open, setOpen] = React.useState(false)
  const [text, setText] = React.useState(() => toText(value, isRange))
  const [invalid, setInvalid] = React.useState(false)
  const rootRef = React.useRef<HTMLDivElement>(null)
  const inputRef = React.useRef<HTMLInputElement>(null)

  // Keep the text in step with the value (picked in the calendar, or set from outside)
  const valueText = toText(value, isRange)
  React.useEffect(() => {
    setText(valueText)
    setInvalid(false)
  }, [valueText])

  // Close on a click outside or on Escape
  React.useEffect(() => {
    if (!open) return
    const onPointer = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false)
        inputRef.current?.focus()
      }
    }
    document.addEventListener("pointerdown", onPointer)
    document.addEventListener("keydown", onKey)
    return () => {
      document.removeEventListener("pointerdown", onPointer)
      document.removeEventListener("keydown", onKey)
    }
  }, [open])

  function commit(next: Date | DateRange | undefined) {
    if (props.value === undefined) setOwn(next)
    if (props.mode === "range") props.onChange?.(next as DateRange | undefined)
    else props.onChange?.(next as Date | undefined)
  }

  function onTyped() {
    const t = text.trim()
    if (!t) {
      setInvalid(false)
      if (value) commit(undefined)
      return
    }
    if (!isRange) {
      const date = parseDate(t)
      setInvalid(!date)
      if (date) commit(date)
      return
    }
    const [a, b] = t.split(/\s+-\s+|\s*-\s*$/).map(parseDate)
    if (!a || (t.includes(" - ") && !b)) return setInvalid(true)
    setInvalid(false)
    commit(b && b < a ? { from: b, to: a } : { from: a, to: b })
  }

  const shownStatus = invalid ? "error" : status
  const shownHelper = invalid ? `Enter ${isRange ? "the dates" : "a date"} as dd/mm/yyyy` : helperText
  const StatusIcon = shownStatus === "default" ? null : STATUS_ICON[shownStatus]

  const calendarProps = { numberOfMonths, showButtons, disabledDays, "aria-label": "Choose a date" }

  return (
    <div ref={rootRef} data-slot="date-picker" className={cn("relative flex w-72 max-w-full flex-col", className)}>
      {(label || topRightLabel) && (
        <div className={cn("flex items-center gap-2 p-1", disabled && "opacity-50")}>
          {label && (
            <label htmlFor={inputId} className="flex-1 text-sm leading-5 font-medium text-field-foreground">
              {label}
            </label>
          )}
          {topRightLabel && <span className="ml-auto text-xs leading-4 text-muted-foreground">{topRightLabel}</span>}
        </div>
      )}

      <div className="relative">
        <div className={fieldVariants({ size, status: shownStatus, disabled })}>
          <input
            ref={inputRef}
            id={inputId}
            name={name}
            type="text"
            inputMode="numeric"
            autoComplete="off"
            placeholder={placeholder}
            disabled={disabled}
            value={text}
            aria-invalid={shownStatus === "error" || undefined}
            aria-describedby={shownHelper ? helperId : undefined}
            onChange={(e) => setText(e.target.value)}
            onBlur={onTyped}
            onKeyDown={(e) => {
              if (e.key === "Enter") onTyped()
              if (e.key === "ArrowDown" && e.altKey) setOpen(true)
            }}
            className={cn(
              "h-full min-w-0 flex-1 bg-transparent text-field-foreground outline-none",
              "placeholder:text-muted-foreground disabled:cursor-not-allowed"
            )}
          />
          <IconButton
            variant="tertiary"
            aria-label={open ? "Close calendar" : "Open calendar"}
            aria-expanded={open}
            aria-haspopup="dialog"
            disabled={disabled}
            onClick={() => setOpen(!open)}
            className={size === "sm" ? "size-7" : undefined}
          >
            <CalendarDays strokeWidth={1.5} />
          </IconButton>
        </div>
        {open && (
          <div role="dialog" aria-label="Calendar" className="absolute top-full left-0 z-50 mt-1">
            {props.mode === "range" ? (
              <Calendar
                {...calendarProps}
                mode="range"
                selected={value as DateRange | undefined}
                onSelect={(range) => {
                  commit(range)
                  if (range?.from && range.to) setOpen(false)
                }}
              />
            ) : (
              <Calendar
                {...calendarProps}
                selected={value as Date | undefined}
                onSelect={(date) => {
                  commit(date)
                  if (date) setOpen(false)
                }}
              />
            )}
          </div>
        )}
      </div>

      {(shownHelper || bottomRightLabel) && (
        <div className={cn("flex items-center gap-2 px-1 pt-1.5 pb-1", disabled && "opacity-50")}>
          {shownHelper && (
            <p id={helperId} className="flex flex-1 items-center gap-1 text-xs leading-4 text-muted-foreground">
              {StatusIcon && shownStatus !== "default" && (
                <StatusIcon
                  aria-hidden="true"
                  strokeWidth={1.5}
                  className={cn("shrink-0", STATUS_ICON_SIZE[shownStatus], STATUS_COLOR[shownStatus])}
                />
              )}
              {shownHelper}
            </p>
          )}
          {bottomRightLabel && <span className="ml-auto text-xs leading-4 text-muted-foreground">{bottomRightLabel}</span>}
        </div>
      )}
    </div>
  )
}

export { DatePicker }
export type { DatePickerProps }
