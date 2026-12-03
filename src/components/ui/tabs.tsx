/**
 * Tabs: coded from the Figma components "Svitzer Tabs" (node 134:1701) and
 * "Svitzer Tabs / Tab item" (node 134:1289) in the Figma file "COAST".
 * Needs tokens.css (imported in index.css) for colors, radius, shadows and font.
 *
 * Figma property  →  prop
 *   Svitzer Tabs · Property 1 = Boxed / Bordered / Lifted tabs  → <Tabs variant="boxed" | "bordered" | "lifted">
 *   Tab item · size = sm | md | lg                           → <Tabs size> (28 / 30 / 32 px)
 *   Tab item · State = Active                                → the selected tab (value / defaultValue)
 *            · State = Hover, Focus                          → real browser states
 *            · State = disabled                              → <TabsTrigger disabled>
 *            · State = error … / warning …                   → <TabsTrigger tone="error" | "warning">
 *   Tab item · Tab Text, Has Icon (+ icon swap)              → children, icon
 *
 * Same API shape as shadcn/ui Tabs, without the Radix dependency. Arrow keys,
 * Home and End move between tabs (and select them), as in the WAI-ARIA tabs pattern.
 */
import * as React from "react"

import { cn } from "@/lib/utils"

type TabsVariant = "boxed" | "bordered" | "lifted"
type TabsSize = "sm" | "md" | "lg"
type TabTone = "default" | "warning" | "error"

type TabsContextValue = {
  value: string | undefined
  select: (value: string) => void
  variant: TabsVariant
  size: TabsSize
  baseId: string
}

const TabsContext = React.createContext<TabsContextValue | null>(null)

function useTabs(component: string) {
  const ctx = React.useContext(TabsContext)
  if (!ctx) throw new Error(`<${component}> must be used inside <Tabs>`)
  return ctx
}

const idFor = (baseId: string, part: "tab" | "panel", value: string) =>
  `${baseId}-${part}-${value.replace(/\s+/g, "-")}`

type TabsProps = Omit<React.ComponentProps<"div">, "defaultValue" | "onChange"> & {
  /** Selected tab. With `onValueChange`, the tabs are controlled. */
  value?: string
  /** Tab selected at first, when uncontrolled. */
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** Figma: Svitzer Tabs Property 1 (Boxed / Bordered / Lifted tabs). */
  variant?: TabsVariant
  /** Figma: Tab item size. */
  size?: TabsSize
}

function Tabs({ value, defaultValue, onValueChange, variant = "lifted", size = "md", className, ...props }: TabsProps) {
  const [own, setOwn] = React.useState(defaultValue)
  const current = value ?? own
  const baseId = React.useId()

  const ctx = React.useMemo<TabsContextValue>(
    () => ({
      value: current,
      select: (next) => {
        if (value === undefined) setOwn(next)
        onValueChange?.(next)
      },
      variant,
      size,
      baseId,
    }),
    [current, value, onValueChange, variant, size, baseId]
  )

  return (
    <TabsContext.Provider value={ctx}>
      <div data-slot="tabs" data-variant={variant} className={cn("flex flex-col", className)} {...props} />
    </TabsContext.Provider>
  )
}

const LIST_VARIANT: Record<TabsVariant, string> = {
  // Figma: Boxed tabs, 4px padding and gap
  boxed: "p-1",
  // Figma: Bordered / Lifted tabs, a border-muted line under the row
  bordered: "shadow-[inset_0_-1px_0_var(--border-muted)]",
  lifted: "shadow-[inset_0_-1px_0_var(--border-muted)]",
}

function TabsList({ className, onKeyDown, ...props }: React.ComponentProps<"div">) {
  const { variant } = useTabs("TabsList")

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    onKeyDown?.(event)
    if (event.defaultPrevented) return
    const tabs = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]:not(:disabled)'))
    const index = tabs.indexOf(document.activeElement as HTMLButtonElement)
    if (index < 0) return
    const target = {
      ArrowRight: tabs[(index + 1) % tabs.length],
      ArrowLeft: tabs[(index - 1 + tabs.length) % tabs.length],
      Home: tabs[0],
      End: tabs[tabs.length - 1],
    }[event.key]
    if (!target) return
    event.preventDefault()
    target.focus()
    target.click()
  }

  return (
    <div
      role="tablist"
      data-slot="tabs-list"
      className={cn("flex flex-wrap items-end gap-1", LIST_VARIANT[variant], className)}
      onKeyDown={handleKeyDown}
      {...props}
    />
  )
}

/* ── Tab item styles ───────────────────────────────────────────────────── */
const TRIGGER_BASE = [
  "group relative inline-flex shrink-0 items-center justify-center rounded-md border border-transparent whitespace-nowrap",
  "font-sans font-medium text-primary outline-none",
  "transition-[opacity,background-color,border-color,box-shadow] duration-150",
  "disabled:pointer-events-none disabled:opacity-50",
  "[&_svg]:pointer-events-none [&_svg]:shrink-0",
].join(" ")

const TRIGGER_SIZE: Record<TabsSize, string> = {
  sm: "h-7 gap-1 px-2 text-sm leading-5 [&_svg]:size-4", // Figma: 28px, padding 4/8, gap 4, SM/Medium
  md: "h-[30px] gap-1.5 px-2.5 text-sm leading-5 [&_svg]:size-[18px]", // Figma: 30px, padding 6/10, gap 6, SM/Medium
  lg: "h-8 gap-2 px-3 text-base leading-6 [&_svg]:size-5", // Figma: 32px, padding 8/12, gap 8, Base/Medium
}

// Icon colour follows the tone (Figma: left-icon is primary / warning / destructive)
const ICON_TONE: Record<TabTone, string> = {
  default: "[&_svg]:text-primary",
  warning: "[&_svg]:text-warning",
  error: "[&_svg]:text-destructive",
}

// Focus (Figma State=Focus): secondary/10 tint, tone border, Shadow/Ring
// (the tint only on unselected tabs, so a selected Boxed tab keeps its fill)
const FOCUS_RING = "not-aria-selected:focus-visible:bg-(--opacity-secondary-10) focus-visible:ring-3 focus-visible:ring-ring-shadow"

const TRIGGER_VARIANT: Record<TabsVariant, Record<TabTone, string>> = {
  boxed: {
    default: cn(
      "not-aria-selected:hover:opacity-80 not-aria-selected:hover:border-ring focus-visible:border-ring focus-visible:opacity-90",
      "aria-selected:bg-secondary aria-selected:text-primary-foreground aria-selected:[&_svg]:text-primary-foreground",
      FOCUS_RING
    ),
    warning: cn(
      "not-aria-selected:hover:opacity-80 not-aria-selected:hover:border-warning focus-visible:border-warning focus-visible:opacity-90",
      "aria-selected:bg-warning aria-selected:text-warning-foreground aria-selected:[&_svg]:text-warning-foreground",
      FOCUS_RING
    ),
    error: cn(
      "not-aria-selected:hover:opacity-80 not-aria-selected:hover:border-destructive focus-visible:border-destructive focus-visible:opacity-90",
      "aria-selected:bg-destructive aria-selected:text-destructive-foreground aria-selected:[&_svg]:text-destructive-foreground",
      FOCUS_RING
    ),
  },
  // Bordered: a 1px line under the item; selected = tone colour, hover = secondary + tint
  bordered: Object.fromEntries(
    (
      [
        ["default", "aria-selected:after:bg-secondary", "focus-visible:border-ring"],
        ["warning", "aria-selected:after:bg-warning", "focus-visible:border-warning"],
        ["error", "aria-selected:after:bg-destructive", "focus-visible:border-destructive"],
      ] as const
    ).map(([tone, line, focus]) => [
      tone,
      cn(
        "after:absolute after:inset-x-[-1px] after:-bottom-px after:h-px after:bg-transparent",
        "aria-selected:text-field-foreground",
        line,
        "not-aria-selected:hover:opacity-80 not-aria-selected:hover:bg-(--opacity-secondary-20) not-aria-selected:hover:after:bg-secondary",
        focus,
        FOCUS_RING
      ),
    ])
  ) as Record<TabTone, string>,
  // Lifted: selected, hovered and focused tabs rise into a folder tab with an open bottom
  lifted: Object.fromEntries(
    (["default", "warning", "error"] as const).map((tone) => [
      tone,
      cn(
        "aria-selected:z-10 aria-selected:rounded-b-none aria-selected:border-border-muted aria-selected:border-b-transparent",
        "aria-selected:bg-card aria-selected:text-field-foreground aria-selected:shadow-[0_1px_0_var(--card)]",
        "hover:rounded-b-none hover:border-border-muted hover:border-b-transparent",
        "not-aria-selected:hover:bg-(--opacity-secondary-20) not-aria-selected:hover:opacity-80",
        "focus-visible:z-10 focus-visible:rounded-b-none focus-visible:border-border-muted focus-visible:border-b-transparent",
        "focus-visible:bg-card focus-visible:ring-3 focus-visible:ring-ring-shadow"
      ),
    ])
  ) as Record<TabTone, string>,
}

// Figma ".Tab / Corner": the curve that joins a lifted tab to the line below it
const CORNER =
  "pointer-events-none absolute -bottom-px z-10 hidden size-[9px] group-hover:block group-focus-visible:block group-aria-selected:block"
const cornerBackground = (side: "left" | "right") => ({
  background: `radial-gradient(circle at ${side === "left" ? "0 0" : "100% 0"}, transparent 7.6px, var(--border-muted) 8px, var(--border-muted) 8.6px, var(--card) 9px)`,
})

type TabsTriggerProps = Omit<React.ComponentProps<"button">, "value"> & {
  /** Identifies the tab; matches a <TabsContent value>. */
  value: string
  /** Figma: State = warning … / error … */
  tone?: TabTone
  /** Icon before the label (Figma: Has Icon + icon swap), e.g. from lucide-react. */
  icon?: React.ReactNode
}

function TabsTrigger({ value, tone = "default", icon, className, children, onClick, ...props }: TabsTriggerProps) {
  const ctx = useTabs("TabsTrigger")
  const selected = ctx.value === value

  return (
    <button
      type="button"
      role="tab"
      id={idFor(ctx.baseId, "tab", value)}
      aria-controls={idFor(ctx.baseId, "panel", value)}
      aria-selected={selected}
      tabIndex={selected ? 0 : -1}
      data-slot="tabs-trigger"
      data-tone={tone}
      className={cn(TRIGGER_BASE, TRIGGER_SIZE[ctx.size], ICON_TONE[tone], TRIGGER_VARIANT[ctx.variant][tone], className)}
      onClick={(e) => {
        onClick?.(e)
        if (!e.defaultPrevented) ctx.select(value)
      }}
      {...props}
    >
      {icon}
      {children}
      {ctx.variant === "lifted" && (
        <>
          <span aria-hidden="true" className={cn(CORNER, "-left-[9px]")} style={cornerBackground("left")} />
          <span aria-hidden="true" className={cn(CORNER, "-right-[9px]")} style={cornerBackground("right")} />
        </>
      )}
    </button>
  )
}

type TabsContentProps = React.ComponentProps<"div"> & {
  /** Shown when the tab with the same value is selected. */
  value: string
}

function TabsContent({ value, className, ...props }: TabsContentProps) {
  const ctx = useTabs("TabsContent")
  if (ctx.value !== value) return null
  return (
    <div
      role="tabpanel"
      id={idFor(ctx.baseId, "panel", value)}
      aria-labelledby={idFor(ctx.baseId, "tab", value)}
      tabIndex={0}
      data-slot="tabs-content"
      className={cn("outline-none focus-visible:ring-3 focus-visible:ring-ring-shadow", className)}
      {...props}
    />
  )
}

export { Tabs, TabsList, TabsTrigger, TabsContent }
export type { TabsProps, TabsTriggerProps, TabsContentProps }
