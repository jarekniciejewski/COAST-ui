import { useState } from "react"

import { TaskCard, TasklistWidget, type Task } from "@/components/ui/tasklist"
import { Checks, CodeSnippet, ComponentSection, MappingTable, SubSection } from "./shared"

// Sample data
const TASKS: Task[] = [
  { id: "1", title: "Sick leave · Lars Jensen", kind: "absence", subtype: "Sick leave", status: "Awaiting approval", operation: "Rotterdam" },
  { id: "2", title: "Cover for Svitzer Mars", kind: "replacement", subtype: "Shift cover", status: "Unfilled", operation: "Rotterdam" },
  { id: "3", title: "Missing STCW certificate", kind: "extra-data", subtype: "Certificate", status: "Requested", operation: "Antwerp" },
  { id: "4", title: "Annual leave · Mia Ortega", kind: "absence", subtype: "Annual leave", status: "Awaiting approval", operation: "Gothenburg" },
  { id: "5", title: "Timesheet correction", kind: "extra-data", subtype: "Timesheet", status: "Requested", operation: "Rotterdam" },
  { id: "6", title: "Family leave · Tom Hale", kind: "absence", subtype: "Family leave", status: "Awaiting approval", operation: "Felixstowe" },
  { id: "7", title: "Bank account update", kind: "extra-data", subtype: "Payroll", status: "Requested", operation: "Antwerp" },
  { id: "8", title: "Crew swap · Svitzer Thor", kind: "replacement", subtype: "Crew swap", status: "Proposed", operation: "Gothenburg" },
  { id: "9", title: "Training sign-off", kind: "extra-data", subtype: "Training", status: "Requested", operation: "Felixstowe" },
  { id: "10", title: "Sick leave · Nina Berg", kind: "absence", subtype: "Sick leave", status: "Awaiting approval", operation: "Antwerp" },
  { id: "11", title: "Medical check due", kind: "extra-data", subtype: "Medical", status: "Requested", operation: "Rotterdam" },
  { id: "12", title: "Standby cover, weekend", kind: "replacement", subtype: "Shift cover", status: "Unfilled", operation: "Antwerp" },
]

const CODE = `<div className="flex h-screen">
  <main className="flex-1">…</main>
  <TasklistWidget
    tasks={tasks}
    newCount={3}
    onTaskSelect={(task) => openTask(task.id)}
    onViewAll={() => navigate("/tasks")}
  />
</div>`

const MAPPING = [
  ["Tasklist Widget · State = Expanded / collapsed", "open / defaultOpen / onOpenChange; the bell tab toggles it"],
  ["State = Expanded filter", "The Filters tab: search (Input), Operations and Types (Combobox), Clear all filters (Button)"],
  ["“My tasks (154)”", 'title="My tasks" + the number of tasks shown'],
  ["“View all” tab", "onViewAll"],
  ["Dot Badge on the bell", "newCount (shown when above 0)"],
  ["Tasklist_box · Type = Absence / Replacement / Entra data", 'task.kind = "absence" · "replacement" · "extra-data"'],
  ["Tasklist_box · icon, Status (hidden)", "showDetails"],
  ["Svitzer Tabs, Svitzer input, Switzer_combobox, Button, Dot Badge", "The COAST Tabs, Input, Combobox, Button and DotBadge components"],
] as const

function TasklistDemo() {
  const [details, setDetails] = useState(false)
  const [hasNew, setHasNew] = useState(true)
  const [open, setOpen] = useState(true)
  const [view, setView] = useState<{ kind: "home" } | { kind: "task"; task: Task } | { kind: "all" }>({ kind: "home" })

  return (
    <div className="flex flex-col gap-4">
      <Checks
        label="Options"
        items={[
          ["Card details (icon, status)", details, setDetails],
          ["New tasks (dot on the bell)", hasNew, setHasNew],
          ["Open", open, setOpen],
        ]}
      />
      <div className="overflow-hidden rounded-xl border border-zinc-200">
        <div className="flex h-[640px] bg-muted">
          <main className="min-w-0 flex-1 overflow-auto p-6">
            {view.kind === "task" ? (
              <>
                <h3 className="text-lg font-semibold text-sidebar-foreground">{view.task.title}</h3>
                <dl className="mt-4 grid max-w-md grid-cols-[max-content_1fr] gap-x-4 gap-y-2 rounded-md border border-border-muted bg-card p-4 text-sm shadow-[0_1px_3px_var(--shadow-xs)]">
                  <dt className="text-muted-foreground">Subtype</dt>
                  <dd className="font-medium text-field-foreground">{view.task.subtype}</dd>
                  <dt className="text-muted-foreground">Operation</dt>
                  <dd className="font-medium text-field-foreground">{view.task.operation}</dd>
                  <dt className="text-muted-foreground">Status</dt>
                  <dd className="font-medium text-field-foreground">{view.task.status}</dd>
                </dl>
              </>
            ) : view.kind === "all" ? (
              <>
                <h3 className="text-lg font-semibold text-sidebar-foreground">All tasks</h3>
                <p className="mt-1 text-sm text-muted-foreground">{TASKS.length} open tasks. This is where onViewAll would take you.</p>
              </>
            ) : (
              <>
                <h3 className="text-lg font-semibold text-sidebar-foreground">Crew planning</h3>
                <p className="mt-1 max-w-[60ch] text-sm text-muted-foreground">
                  The app screen behind the widget. Pick a task to open it here, open Filters to narrow the list, or hide the
                  panel with the bell.
                </p>
              </>
            )}
          </main>
          <TasklistWidget
            tasks={TASKS}
            open={open}
            onOpenChange={setOpen}
            newCount={hasNew ? 3 : 0}
            showDetails={details}
            onTaskSelect={(task) => setView({ kind: "task", task })}
            onViewAll={() => setView({ kind: "all" })}
          />
        </div>
      </div>
      <div className="overflow-hidden rounded-xl border border-zinc-200">
        <CodeSnippet code={CODE} />
      </div>
    </div>
  )
}

export function TasklistShowcase() {
  return (
    <ComponentSection
      id="tasklist"
      index="09"
      title="Tasklist"
      description="The task panel from the Figma components “Tasklist Widget update” and “Tasklist_box _update”, built from the COAST Tabs, Input, Combobox, Button and Dot badge. It docks on the right of a screen and collapses to its bell tab."
      stats={[
        [3, "widget states"],
        [3, "task types"],
        [5, "COAST components inside"],
      ]}
    >
      <SubSection id="tasklist-try" title="Try it" note="Sample tasks, people and ports.">
        <TasklistDemo />
      </SubSection>
      <SubSection id="tasklist-cards" title="Task card" note="Tasklist_box _update: the three types, plain and with details (icon and status).">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {TASKS.slice(0, 3).map((t) => (
            <div key={t.id} className="flex flex-col gap-3">
              <TaskCard task={t} className="max-w-[300px] border border-dashed border-zinc-300" />
              <TaskCard task={t} showDetails className="max-w-[300px] border border-dashed border-zinc-300" />
            </div>
          ))}
        </div>
      </SubSection>
      <SubSection id="tasklist-mapping" title="From Figma to code">
        <MappingTable rows={MAPPING} />
      </SubSection>
    </ComponentSection>
  )
}
