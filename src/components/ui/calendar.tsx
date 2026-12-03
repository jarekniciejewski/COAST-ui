/**
 * Calendar: coded from the Figma component "Svitzer_date_picker" (Figma file "COAST", node 100:1095).
 * Needs tokens.css (imported in index.css) for colors, radius, shadows and font.
 *
 * Figma property  →  prop
 *   Variants = Basic calendar                    → <Calendar />
 *              Basic calendar with date range    → mode="range"
 *              Wide calendar                     → numberOfMonths={2}
 *              Wide calendar date range          → mode="range" numberOfMonths={2}
 *              year picker                       → click the month name (or defaultView="years")
 *   Buttons (Clear, Today)                       → showButtons (default true)
 *
 * Day cells use the DS Button hover and pressed states (border-hover outline, accent fill).
 * The year picker lists `fromYear`–`toYear` and scrolls; 16 years (4 rows) show at a time.
 * Keyboard: arrow keys move a day or a week, Page Up / Page Down move a month,
 * Home / End go to the start or end of the week.
 */
import * as React from "react"
import { CalendarArrowUp, CalendarMinus, ChevronDown, ChevronLeft, ChevronRight, ChevronUp } from "lucide-react"

import { Button } from "@/components/ui/button"
import { IconButton } from "@/components/ui/icon-button"
import { cn } from "@/lib/utils"

type DateRange = { from?: Date; to?: Date }

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
] as const
const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"] as const

/* ── date helpers ─────────────────────────────────────────────────────── */
const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate())
const startOfMonth = (d: Date) => new Date(d.getFullYear(), d.getMonth(), 1)
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)
const addMonths = (d: Date, n: number) => {
  const target = new Date(d.getFullYear(), d.getMonth() + n, 1)
  const lastDay = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate()
  return new Date(target.getFullYear(), target.getMonth(), Math.min(d.getDate(), lastDay))
}
const dayKey = (d?: Date) => (d ? d.getFullYear() * 10000 + d.getMonth() * 100 + d.getDate() : 0)
const isSameDay = (a?: Date, b?: Date) => !!a && !!b && dayKey(a) === dayKey(b)
const pad = (n: number) => String(n).padStart(2, "0")

/** Formats a date as dd/mm/yyyy, the format used in the Figma date field. */
function formatDate(date?: Date) {
  return date ? `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()}` : ""
}

/** Reads dd/mm/yyyy (also with . or - between the parts). Returns undefined if it isn't a real date. */
function parseDate(text: string): Date | undefined {
  const m = /^\s*(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})\s*$/.exec(text)
  if (!m) return undefined
  const date = new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1]))
  return date.getMonth() === Number(m[2]) - 1 ? date : undefined
}

/** The weeks (Sunday first) that show a month, including the days from neighbouring months. */
function weeksOf(month: Date) {
  const first = startOfMonth(month)
  const last = new Date(month.getFullYear(), month.getMonth() + 1, 0)
  const weeks: Date[][] = []
  for (let day = addDays(first, -first.getDay()); day <= last; ) {
    const week: Date[] = []
    for (let i = 0; i < 7; i++) {
      week.push(day)
      day = addDays(day, 1)
    }
    weeks.push(week)
  }
  return weeks
}

/* ── styles ───────────────────────────────────────────────────────────── */
// Same interaction states as the DS Button (tertiary): border-hover on hover,
// accent fill + border on press, ring + ring-shadow on keyboard focus.
const CELL = [
  "inline-grid place-items-center rounded-md border border-transparent text-sm leading-5 tabular-nums outline-none",
  "transition-[background-color,border-color,box-shadow] duration-150",
  "enabled:hover:border-border-hover enabled:active:border-border enabled:active:bg-accent",
  "focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring-shadow",
  "disabled:cursor-not-allowed disabled:opacity-50",
].join(" ")

// Figma: selected day in Basic calendar = muted fill + ring stroke
const DAY_SELECTED = "border-ring bg-muted text-accent-foreground enabled:hover:border-ring"
// Figma: start and end of a range = secondary fill, white Semi Bold
const DAY_RANGE_END = "bg-secondary font-semibold text-primary-foreground"
// Figma: days inside a range = muted fill
const DAY_IN_RANGE = "bg-muted text-accent-foreground"

/* ── component ────────────────────────────────────────────────────────── */
type CalendarBaseProps = {
  /** One month (Basic) or two side by side (Wide). */
  numberOfMonths?: 1 | 2
  /** Show the Clear and Today buttons (Figma: Buttons). */
  showButtons?: boolean
  /** Month shown first. Defaults to the selected date, or today. */
  defaultMonth?: Date
  /** Open on the day grid or on the year picker. */
  defaultView?: "days" | "years"
  /** First and last year in the year picker. */
  fromYear?: number
  toYear?: number
  /** Return true for days that can't be picked. */
  disabledDays?: (date: Date) => boolean
  /** Which day counts as today (for the Today button). Defaults to the real date. */
  today?: Date
  className?: string
  "aria-label"?: string
}

type CalendarSingleProps = CalendarBaseProps & {
  mode?: "single"
  /** The picked day. With `onSelect`, the calendar is controlled; without it, this is the starting value. */
  selected?: Date
  onSelect?: (date: Date | undefined) => void
}

type CalendarRangeProps = CalendarBaseProps & {
  mode: "range"
  /** The picked range. With `onSelect`, the calendar is controlled; without it, this is the starting value. */
  selected?: DateRange
  onSelect?: (range: DateRange | undefined) => void
}

type CalendarProps = CalendarSingleProps | CalendarRangeProps

function Calendar(props: CalendarProps) {
  const {
    numberOfMonths = 1,
    showButtons = true,
    defaultView = "days",
    disabledDays,
    className,
    "aria-label": ariaLabel = "Calendar",
  } = props
  const isRange = props.mode === "range"
  const today = startOfDay(props.today ?? new Date())
  const fromYear = props.fromYear ?? today.getFullYear() - 100
  const toYear = props.toYear ?? today.getFullYear() + 20

  // Selection: controlled when onSelect is passed, otherwise kept here
  const [ownSingle, setOwnSingle] = React.useState<Date | undefined>(isRange ? undefined : (props.selected as Date | undefined))
  const [ownRange, setOwnRange] = React.useState<DateRange | undefined>(isRange ? (props.selected as DateRange | undefined) : undefined)
  const single = isRange ? undefined : props.onSelect ? (props.selected as Date | undefined) : ownSingle
  const range = isRange ? (props.onSelect ? (props.selected as DateRange | undefined) : ownRange) : undefined

  function setSingle(date: Date | undefined) {
    if (props.mode === "range") return
    if (props.onSelect) props.onSelect(date)
    else setOwnSingle(date)
  }
  function setRange(next: DateRange | undefined) {
    if (props.mode !== "range") return
    if (props.onSelect) props.onSelect(next)
    else setOwnRange(next)
  }

  const anchor = single ?? range?.from ?? today
  const [month, setMonth] = React.useState(() => startOfMonth(props.defaultMonth ?? anchor))
  const [view, setView] = React.useState<"days" | "years">(defaultView)
  const [focused, setFocused] = React.useState<Date>(() => startOfDay(anchor))
  const [hovered, setHovered] = React.useState<Date | undefined>()

  const rootRef = React.useRef<HTMLDivElement>(null)
  const yearsRef = React.useRef<HTMLDivElement>(null)
  const moveFocus = React.useRef(false)

  // After keyboard navigation, move the browser focus to the new day
  React.useEffect(() => {
    if (!moveFocus.current) return
    moveFocus.current = false
    rootRef.current?.querySelector<HTMLButtonElement>(`[data-day="${dayKey(focused)}"]`)?.focus()
  }, [focused, month])

  // Year picker: scroll so the shown year sits in the second row
  React.useLayoutEffect(() => {
    if (view !== "years" || !yearsRef.current) return
    const row = Math.floor((month.getFullYear() - fromYear) / 4)
    yearsRef.current.scrollTop = Math.max(0, (row - 1) * 40) // 32px row + 8px gap
  }, [view, month, fromYear])

  const hasSelection = isRange ? !!range?.from : !!single
  const lastShown = new Date(month.getFullYear(), month.getMonth() + numberOfMonths, 0)

  function pick(date: Date) {
    setFocused(date)
    if (date < month || date > lastShown) setMonth(startOfMonth(date))
    if (!isRange) return setSingle(date)
    if (!range?.from || range.to) return setRange({ from: date, to: undefined })
    setHovered(undefined)
    setRange(date < range.from ? { from: date, to: range.from } : { from: range.from, to: date })
  }

  function goTo(date: Date) {
    setFocused(date)
    if (date < month) setMonth(startOfMonth(date))
    else if (date > lastShown) setMonth(startOfMonth(addMonths(date, 1 - numberOfMonths)))
    moveFocus.current = true
  }

  function onDayKeyDown(event: React.KeyboardEvent<HTMLButtonElement>) {
    const steps: Record<string, () => Date> = {
      ArrowLeft: () => addDays(focused, -1),
      ArrowRight: () => addDays(focused, 1),
      ArrowUp: () => addDays(focused, -7),
      ArrowDown: () => addDays(focused, 7),
      PageUp: () => addMonths(focused, -1),
      PageDown: () => addMonths(focused, 1),
      Home: () => addDays(focused, -focused.getDay()),
      End: () => addDays(focused, 6 - focused.getDay()),
    }
    const step = steps[event.key]
    if (!step) return
    event.preventDefault()
    goTo(step())
  }

  function stepMonth(direction: -1 | 1) {
    if (view === "years") {
      yearsRef.current?.scrollBy({ top: direction * 160, behavior: "smooth" })
      return
    }
    setMonth(addMonths(month, direction))
  }

  function pickYear(year: number) {
    setMonth(new Date(year, month.getMonth(), 1))
    setFocused(new Date(year, month.getMonth(), Math.min(focused.getDate(), 28)))
    setView("days")
  }

  function clear() {
    if (isRange) setRange(undefined)
    else setSingle(undefined)
  }

  function goToday() {
    setView("days")
    setMonth(startOfMonth(today))
    setFocused(today)
    if (isRange) setRange({ from: today, to: undefined })
    else setSingle(today)
  }

  // Range preview while the end date is still being chosen
  const rangeFrom = range?.from
  const rangeTo = range?.to ?? (rangeFrom && hovered ? hovered : undefined)
  const [low, high] = rangeFrom && rangeTo && rangeTo < rangeFrom ? [rangeTo, rangeFrom] : [rangeFrom, rangeTo]
  // Only days of the shown month can take the roving tab stop
  const focusInView =
    focused.getMonth() === month.getMonth() ||
    (numberOfMonths === 2 && focused.getMonth() === addMonths(month, 1).getMonth())
  const tabDay = focusInView ? focused : month

  function dayClass(date: Date, outside: boolean) {
    if (outside) return "text-muted-foreground"
    if (!isRange) return isSameDay(date, single) ? DAY_SELECTED : "text-foreground"
    if (isSameDay(date, range?.from) || isSameDay(date, range?.to)) return DAY_RANGE_END
    if (low && high && date > low && date < high) return DAY_IN_RANGE
    return "text-foreground"
  }

  const months = Array.from({ length: view === "years" ? 1 : numberOfMonths }, (_, i) => addMonths(startOfMonth(month), i))

  return (
    <div
      ref={rootRef}
      role="group"
      aria-label={ariaLabel}
      data-slot="calendar"
      className={cn(
        "inline-flex w-max max-w-full flex-col rounded-md border border-input bg-background p-3 font-sans",
        // Figma: shadow/xs (0 1px 3px, 1% black)
        "shadow-(--checkbox-shadow)",
        numberOfMonths === 2 && view === "days" ? "gap-2" : "gap-4",
        className
      )}
    >
      <div className="flex flex-wrap gap-2">
        {months.map((shown, i) => {
          const first = i === 0
          const last = i === months.length - 1
          return (
            <div key={shown.getTime()} className="flex w-56 flex-col gap-4">
              {/* Header: previous · month and year · next */}
              <div className="flex h-9 items-center justify-between pt-1">
                {first ? (
                  <IconButton
                    variant="secondary"
                    aria-label={view === "years" ? "Earlier years" : "Previous month"}
                    onClick={() => stepMonth(-1)}
                  >
                    <ChevronLeft strokeWidth={1.5} />
                  </IconButton>
                ) : (
                  <span className="size-8" />
                )}
                <Button
                  variant="tertiary"
                  aria-expanded={view === "years"}
                  aria-label={`${MONTHS[shown.getMonth()]} ${shown.getFullYear()}, ${view === "years" ? "close" : "choose"} year`}
                  rightIcon={view === "years" ? <ChevronUp strokeWidth={1.5} /> : <ChevronDown strokeWidth={1.5} />}
                  onClick={() => setView(view === "years" ? "days" : "years")}
                >
                  {MONTHS[shown.getMonth()]} {shown.getFullYear()}
                </Button>
                {last ? (
                  <IconButton
                    variant="secondary"
                    aria-label={view === "years" ? "Later years" : "Next month"}
                    onClick={() => stepMonth(1)}
                  >
                    <ChevronRight strokeWidth={1.5} />
                  </IconButton>
                ) : (
                  <span className="size-8" />
                )}
              </div>

              {view === "years" ? (
                <div
                  ref={yearsRef}
                  role="listbox"
                  aria-label="Year"
                  className={cn(
                    "grid h-[152px] grid-cols-4 auto-rows-[32px] gap-y-2 overflow-y-auto",
                    // Figma Scrollbar: 4px, opacity/neutral/20 thumb on an opacity/secondary/40 track
                    "[scrollbar-color:var(--opacity-neutral-20)_var(--opacity-secondary-40)] [scrollbar-width:thin]",
                    "[&::-webkit-scrollbar]:w-1 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-(--opacity-neutral-20)",
                    "[&::-webkit-scrollbar-track]:rounded-full [&::-webkit-scrollbar-track]:bg-(--opacity-secondary-40)"
                  )}
                >
                  {Array.from({ length: toYear - fromYear + 1 }, (_, y) => fromYear + y).map((year) => {
                    const current = year === month.getFullYear()
                    return (
                      <button
                        key={year}
                        type="button"
                        role="option"
                        aria-selected={current}
                        onClick={() => pickYear(year)}
                        className={cn(CELL, "h-8", current ? DAY_RANGE_END : "text-foreground")}
                      >
                        {year}
                      </button>
                    )
                  })}
                </div>
              ) : (
                <div role="group" aria-label={`${MONTHS[shown.getMonth()]} ${shown.getFullYear()}`} className="flex flex-col gap-2">
                  <div className="grid grid-cols-7" aria-hidden="true">
                    {WEEKDAYS.map((d) => (
                      <span key={d} className="grid h-5 place-items-center text-xs leading-4 text-muted-foreground">
                        {d}
                      </span>
                    ))}
                  </div>
                  {weeksOf(shown).map((week) => (
                    <div key={dayKey(week[0])} className="grid grid-cols-7">
                      {week.map((date) => {
                        const outside = date.getMonth() !== shown.getMonth()
                        const selected =
                          !outside &&
                          (isRange
                            ? isSameDay(date, range?.from) || isSameDay(date, range?.to)
                            : isSameDay(date, single))
                        return (
                          <button
                            key={dayKey(date)}
                            type="button"
                            data-day={outside ? undefined : dayKey(date)}
                            tabIndex={!outside && isSameDay(date, tabDay) ? 0 : -1}
                            aria-label={`${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()}${isSameDay(date, today) ? ", today" : ""}`}
                            aria-pressed={selected}
                            disabled={disabledDays?.(date)}
                            onClick={() => pick(date)}
                            onKeyDown={onDayKeyDown}
                            onFocus={() => !outside && setFocused(date)}
                            onMouseEnter={() => isRange && range?.from && !range.to && setHovered(date)}
                            className={cn(CELL, "size-8", dayClass(date, outside))}
                          >
                            {date.getDate()}
                          </button>
                        )
                      })}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )
        })}
      </div>

      {showButtons && (
        <div className="flex items-center border-t border-border-muted">
          <Button variant="tertiary" leftIcon={<CalendarMinus strokeWidth={1.5} />} disabled={!hasSelection} onClick={clear}>
            Clear
          </Button>
          <Button variant="tertiary" leftIcon={<CalendarArrowUp strokeWidth={1.5} />} onClick={goToday}>
            Today
          </Button>
        </div>
      )}
    </div>
  )
}

export { Calendar, formatDate, parseDate }
export type { CalendarProps, DateRange }
