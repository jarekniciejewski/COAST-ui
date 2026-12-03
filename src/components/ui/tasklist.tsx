/**
 * Tasklist: coded from the Figma components "Tasklist Widget update" (node 114:2624, the panel)
 * and "Tasklist_box _update" (node 114:2578, one task) in the Figma file "COAST".
 * Built from the COAST Tabs, Input, Combobox, Button and DotBadge.
 * Needs tokens.css and index.css (for --panel-shadow).
 *
 * Figma property  →  prop
 *   Tasklist Widget · State = Expanded / collapsed   → open / defaultOpen / onOpenChange (the bell tab toggles it)
 *   Tasklist Widget · State = Expanded filter         → the "Filters" tab (search, Operations, Types, Clear all filters)
 *   "My tasks (154)"                                  → title + the number of tasks shown
 *   "View all" tab                                    → onViewAll
 *   Dot Badge on the bell                             → newCount (shown when > 0)
 *   Tasklist_box · Type = Absence / Replacement / Entra data → task.kind
 *   Tasklist_box · icon, Status (hidden by default)   → showDetails
 *
 * Place it on the right of a full-height flex row. Collapsed, the panel is 0px wide and only
 * the bell tab shows, sticking out on its left.
 */
import * as React from "react"
import { ArrowLeftRight, Asterisk, Bell, ChevronDown, ChevronLeft, ChevronUp, FilterX, Search, UserX, type LucideIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Combobox, type ComboboxOption } from "@/components/ui/combobox"
import { DotBadge } from "@/components/ui/dot-badge"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { cn } from "@/lib/utils"

type TaskKind = "absence" | "replacement" | "extra-data"

type Task = {
  id: string
  /** Figma: "Task name". */
  title: string
  /** Figma: Tasklist_box Type. */
  kind: TaskKind
  /** Figma: "Task subtype". */
  subtype: string
  /** Figma: the hidden "Status" text (shown with showDetails). */
  status?: string
  /** Used by the Operations filter. */
  operation?: string
}

const KIND_LABEL: Record<TaskKind, string> = { absence: "Absence", replacement: "Replacement", "extra-data": "Extra data" }
const KIND_ICON: Record<TaskKind, LucideIcon> = {
  absence: UserX,
  replacement: ArrowLeftRight,
  "extra-data": Asterisk,
}

/* ── Task card (Tasklist_box _update) ─────────────────────────────────── */
type TaskCardProps = Omit<React.ComponentProps<"button">, "children"> & {
  task: Task
  /** Show the type icon and the status (hidden by default in Figma). */
  showDetails?: boolean
}

function TaskCard({ task, showDetails = false, className, ...props }: TaskCardProps) {
  const Icon = KIND_ICON[task.kind]
  return (
    <button
      type="button"
      data-slot="task-card"
      className={cn(
        // Figma: padding 4/16, gap 8, 4px top corners, border-muted line below
        "group flex w-full flex-col gap-2 rounded-t-md border-b border-border-muted bg-card px-4 py-1 text-left outline-none",
        "focus-visible:rounded-md focus-visible:ring-3 focus-visible:ring-ring-shadow",
        className
      )}
      {...props}
    >
      <span className="flex min-h-6 min-w-0 items-center gap-1 text-base leading-6 font-medium text-card-foreground">
        {showDetails && <Icon aria-hidden="true" strokeWidth={1.5} className="size-3 shrink-0 text-muted-foreground" />}
        <span className="truncate group-hover:underline group-hover:underline-offset-3">{task.title}</span>
      </span>
      <span className="flex min-h-5 flex-wrap items-center gap-2 text-xs leading-4 font-medium text-field-foreground">
        <span>{KIND_LABEL[task.kind]}</span>
        <span aria-hidden="true" className="text-sm leading-5 font-normal text-border-muted">
          |
        </span>
        <span>{task.subtype}</span>
        {showDetails && task.status && (
          <>
            <span aria-hidden="true" className="text-sm leading-5 font-normal text-border-muted">
              |
            </span>
            <span className="font-normal text-muted-foreground">{task.status}</span>
          </>
        )}
      </span>
    </button>
  )
}

/* ── Widget (Tasklist Widget update) ──────────────────────────────────── */
type TasklistWidgetProps = Omit<React.ComponentProps<"aside">, "title"> & {
  tasks: readonly Task[]
  /** Heading; the number of tasks shown is added after it. */
  title?: string
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Called when a task is picked. */
  onTaskSelect?: (task: Task) => void
  /** Called by the "View all" tab. */
  onViewAll?: () => void
  /** Number of new tasks; a red dot shows on the bell when it's above 0. */
  newCount?: number
  /** Show the type icon and status on every card. */
  showDetails?: boolean
  /** Choices for the Operations filter. Defaults to the operations found in `tasks`. */
  operations?: readonly ComboboxOption[]
}

const SCROLLBAR =
  "[scrollbar-color:var(--opacity-neutral-20)_var(--opacity-secondary-40)] [scrollbar-width:thin] " +
  "[&::-webkit-scrollbar]:w-3 [&::-webkit-scrollbar-track]:rounded-full [&::-webkit-scrollbar-track]:bg-(--opacity-secondary-40) " +
  "[&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:border-4 [&::-webkit-scrollbar-thumb]:border-solid " +
  "[&::-webkit-scrollbar-thumb]:border-transparent [&::-webkit-scrollbar-thumb]:bg-(--opacity-neutral-20) [&::-webkit-scrollbar-thumb]:bg-clip-padding"

function TasklistWidget({
  tasks,
  title = "My tasks",
  open,
  defaultOpen = true,
  onOpenChange,
  onTaskSelect,
  onViewAll,
  newCount = 0,
  showDetails = false,
  operations,
  className,
  ...props
}: TasklistWidgetProps) {
  const [ownOpen, setOwnOpen] = React.useState(defaultOpen)
  const isOpen = open ?? ownOpen
  const setOpen = (next: boolean) => {
    if (open === undefined) setOwnOpen(next)
    onOpenChange?.(next)
  }

  const [filtersOpen, setFiltersOpen] = React.useState(false)
  const [query, setQuery] = React.useState("")
  const [operation, setOperation] = React.useState<string | null>(null)
  const [kind, setKind] = React.useState<string | null>(null)
  const panelId = React.useId()

  const operationOptions = React.useMemo<readonly ComboboxOption[]>(
    () =>
      operations ??
      [...new Set(tasks.map((t) => t.operation).filter((o): o is string => !!o))]
        .sort()
        .map((o) => ({ value: o, label: o })),
    [operations, tasks]
  )
  const kindOptions: ComboboxOption[] = (Object.keys(KIND_LABEL) as TaskKind[]).map((k) => ({ value: k, label: KIND_LABEL[k] }))

  const q = query.trim().toLowerCase()
  const shown = tasks.filter(
    (t) =>
      (!q || `${t.title} ${t.subtype} ${t.status ?? ""}`.toLowerCase().includes(q)) &&
      (!operation || t.operation === operation) &&
      (!kind || t.kind === kind)
  )
  const filtered = !!(q || operation || kind)
  const clearFilters = () => {
    setQuery("")
    setOperation(null)
    setKind(null)
  }

  return (
    <aside
      aria-label={title}
      data-slot="tasklist"
      data-state={isOpen ? "open" : "closed"}
      className={cn(
        "relative flex h-full shrink-0 flex-col border-l border-border-muted bg-card font-sans shadow-(--panel-shadow)",
        "transition-[width] duration-200",
        isOpen ? "w-[350px] max-w-[calc(100vw-62px)]" : "w-0",
        className
      )}
      {...props}
    >
      {/* Bell tab (Figma: 62 × 59, sticks out on the left; Dot Badge when there's something new) */}
      <div className="absolute top-4 -left-[62px] grid h-[59px] w-[62px] place-items-center border border-r-0 border-border-muted bg-card p-1 shadow-(--panel-shadow) [clip-path:inset(-20px_0_-20px_-20px)]">
        <button
          type="button"
          aria-expanded={isOpen}
          aria-controls={panelId}
          aria-label={`${isOpen ? "Hide" : "Show"} ${title}${newCount > 0 ? `, ${newCount} new` : ""}`}
          onClick={() => setOpen(!isOpen)}
          className="relative grid h-8 w-[46px] place-items-center rounded-[6px] border border-transparent text-sidebar-foreground outline-none hover:border-border-hover focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring-shadow"
        >
          <Bell aria-hidden="true" strokeWidth={1.5} className="size-6" />
          {newCount > 0 && <DotBadge variant="destructive" className="absolute top-[3px] left-[29px] w-4 justify-center" />}
        </button>
      </div>

      {isOpen && (
        <div id={panelId} className="flex min-h-0 flex-1 flex-col gap-2 px-3 pt-3 pb-1">
          <Tabs
            variant="lifted"
            value={filtersOpen ? "filters" : ""}
            onValueChange={(v) => v === "filters" && setFiltersOpen(!filtersOpen)}
            className="gap-2"
          >
            {/* Header: title + Filters / View all (Figma: 36px, border-muted line below) */}
            <div className="flex h-9 items-center gap-1 border-b border-border-muted py-1">
              <h2 className="min-w-0 flex-1 truncate text-lg leading-7 font-semibold text-sidebar-foreground">
                {title} ({shown.length})
              </h2>
              <TabsList aria-label="Task list tools" className="-mb-[5px] self-end shadow-none">
                <TabsTrigger
                  value="filters"
                  icon={filtersOpen ? <ChevronDown strokeWidth={1.5} /> : <ChevronUp strokeWidth={1.5} />}
                >
                  Filters
                </TabsTrigger>
                <TabsTrigger
                  value="all"
                  icon={<ChevronLeft strokeWidth={1.5} />}
                  onClick={(e) => {
                    e.preventDefault()
                    onViewAll?.()
                  }}
                >
                  View all
                </TabsTrigger>
              </TabsList>
            </div>

            {/* Filters (Figma State=Expanded filter) */}
            <TabsContent value="filters" tabIndex={-1} className="flex flex-col gap-2 focus-visible:ring-0">
              <Input
                size="sm"
                placeholder="Search by keyword"
                aria-label="Search by keyword"
                rightIcon={<Search strokeWidth={1.5} />}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <Combobox
                size="sm"
                className="w-full"
                placeholder="Operations"
                searchPlaceholder="Search operations"
                options={operationOptions}
                value={operation}
                onValueChange={(v) => setOperation(v ?? null)}
              />
              <Combobox
                size="sm"
                className="w-full"
                placeholder="Types"
                searchPlaceholder="Search types"
                options={kindOptions}
                value={kind}
                onValueChange={(v) => setKind(v ?? null)}
              />
              <Button
                variant="tertiary"
                leftIcon={<FilterX strokeWidth={1.5} />}
                disabled={!filtered}
                onClick={clearFilters}
                className="self-end"
              >
                Clear all filters
              </Button>
            </TabsContent>
          </Tabs>

          {/* Task list (Figma: 8px gap, 12px scrollbar) */}
          <ul className={cn("flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto pr-2", SCROLLBAR)}>
            {shown.map((t) => (
              <li key={t.id}>
                <TaskCard
                  task={t}
                  showDetails={showDetails}
                  onClick={() => onTaskSelect?.(t)}
                  className={filtersOpen ? "bg-(--opacity-secondary-20)" : undefined}
                />
              </li>
            ))}
            {shown.length === 0 && (
              <li className="flex flex-col items-center gap-2 px-2 py-6 text-center text-sm leading-5 text-muted-foreground">
                No tasks match these filters.
                {filtered && (
                  <Button variant="tertiary" onClick={clearFilters}>
                    Clear all filters
                  </Button>
                )}
              </li>
            )}
          </ul>
        </div>
      )}
    </aside>
  )
}

export { TasklistWidget, TaskCard }
export type { Task, TaskKind, TasklistWidgetProps, TaskCardProps }
