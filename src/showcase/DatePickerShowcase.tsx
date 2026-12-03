import { useState } from "react"

import { Calendar, type DateRange } from "@/components/ui/calendar"
import { DatePicker } from "@/components/ui/date-picker"
import { Checks, Choice, ComponentSection, MappingTable, Playground, SubSection, TextSetting } from "./shared"

const MODES = ["single", "range"] as const
const SIZES = ["md", "sm"] as const
const STATUSES = ["default", "warning", "error"] as const
const MONTHS = ["1", "2"] as const

type Mode = (typeof MODES)[number]
type Size = (typeof SIZES)[number]
type Status = (typeof STATUSES)[number]

const HELPER: Record<Status, string> = {
  default: "Vessel time (UTC+1)",
  warning: "Falls on a public holiday",
  error: "The end date is before the start date",
}

// The dates used in the Figma file
const JUNE_18 = new Date(2026, 5, 18)
const JUNE_30 = new Date(2026, 5, 30)
const JULY_9 = new Date(2026, 6, 9)

const MAPPING = [
  ["Svitzer_date_picker · Variants = Basic calendar", "<Calendar />"],
  ["Basic calendar with date range", '<Calendar mode="range" />'],
  ["Wide calendar · Wide calendar date range", 'numberOfMonths={2} (with or without mode="range")'],
  ["year picker", 'Click the month name; defaultView="years" opens on it'],
  ["Buttons (Clear, Today)", "showButtons (default true)"],
  ["Switzer_date_picker_elements · Size = md, sm", 'size="md" (36 px) · "sm" (32 px)'],
  ["State = Warning, Error", 'status="warning" · "error"'],
  ["State = Focus, Warning_Focus, Error_Focus", "Handled by the browser when someone clicks or tabs into the field"],
  ["State = Disabled", "disabled"],
  ["Variants = Inactive / Active", "Placeholder until a date is picked or typed"],
  ["Top left label · Top right label", 'label="…" · topRightLabel="…"'],
  ["Bottom left label (+ status icon) · Bottom right label", 'helperText="…" · bottomRightLabel="…"'],
] as const

function DatePickerPlayground() {
  const [mode, setMode] = useState<Mode>("range")
  const [size, setSize] = useState<Size>("md")
  const [status, setStatus] = useState<Status>("default")
  const [months, setMonths] = useState<(typeof MONTHS)[number]>("1")
  const [label, setLabel] = useState("Charter period")
  const [helper, setHelper] = useState(true)
  const [buttons, setButtons] = useState(true)
  const [disabled, setDisabled] = useState(false)

  const attrs = [
    mode === "range" && 'mode="range"',
    label && `label="${label}"`,
    size !== "md" && `size="${size}"`,
    status !== "default" && `status="${status}"`,
    helper && `helperText="${HELPER[status]}"`,
    months === "2" && "numberOfMonths={2}",
    !buttons && "showButtons={false}",
    disabled && "disabled",
  ].filter(Boolean)
  const code = `<DatePicker\n  ${attrs.join("\n  ")}\n/>`

  const shared = {
    label: label || undefined,
    size,
    status,
    helperText: helper ? HELPER[status] : undefined,
    numberOfMonths: Number(months) as 1 | 2,
    showButtons: buttons,
    disabled,
  }

  return (
    <Playground
      code={code}
      controls={
        <>
          <Choice label="Mode" options={MODES} value={mode} onChange={setMode} />
          <Choice label="Size" options={SIZES} value={size} onChange={setSize} />
          <Choice label="Status" options={STATUSES} value={status} onChange={setStatus} />
          <Choice label="Months" options={MONTHS} value={months} onChange={setMonths} />
          <TextSetting id="date-label" label="Label" value={label} onChange={setLabel} />
          <Checks
            label="Options"
            items={[
              ["Helper text", helper, setHelper],
              ["Buttons (Clear, Today)", buttons, setButtons],
              ["Disabled", disabled, setDisabled],
            ]}
          />
        </>
      }
      preview={
        // Room below the field for the open calendar
        <div className="flex min-h-[460px] w-full flex-col items-center gap-3 self-start">
          {mode === "range" ? <DatePicker key="range" mode="range" {...shared} /> : <DatePicker key="single" {...shared} />}
          <p className="text-xs text-zinc-500">Open the calendar with the button, or type dd/mm/yyyy</p>
        </div>
      }
    />
  )
}

function CalendarVariants() {
  const [single, setSingle] = useState<Date | undefined>(JUNE_18)
  const [range, setRange] = useState<DateRange | undefined>({ from: JUNE_18, to: JUNE_30 })
  const [wide, setWide] = useState<Date | undefined>(JUNE_18)
  const [wideRange, setWideRange] = useState<DateRange | undefined>({ from: JUNE_18, to: JULY_9 })

  const items = [
    ["Basic calendar", <Calendar selected={single} onSelect={setSingle} />],
    ["Basic calendar with date range", <Calendar mode="range" selected={range} onSelect={setRange} />],
    ["Year picker", <Calendar defaultMonth={JUNE_18} defaultView="years" />],
    ["Wide calendar", <Calendar numberOfMonths={2} selected={wide} onSelect={setWide} />],
    ["Wide calendar date range", <Calendar mode="range" numberOfMonths={2} selected={wideRange} onSelect={setWideRange} />],
  ] as const

  return (
    <div className="flex flex-wrap items-start gap-x-6 gap-y-8">
      {items.map(([name, calendar]) => (
        <figure key={name} className="m-0 flex min-w-0 flex-col gap-2">
          <figcaption className="font-mono text-xs text-zinc-500">{name}</figcaption>
          {calendar}
        </figure>
      ))}
    </div>
  )
}

function FieldMatrix() {
  const [filled, setFilled] = useState<"inactive" | "active">("inactive")
  const rows = [...STATUSES.map((s) => [s, s, false] as const), ["disabled", "default", true] as const]

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Show" options={["inactive", "active"] as const} value={filled} onChange={setFilled} />
      <div className="overflow-x-auto rounded-xl border border-zinc-200">
        <table className="w-full min-w-[700px] border-collapse text-left">
          <thead className="bg-zinc-50 font-mono text-[11px] tracking-wide text-zinc-500 uppercase">
            <tr>
              {["state", "md", "sm"].map((h) => (
                <th key={h} scope="col" className="px-4 py-3 font-medium">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(([name, status, disabled]) => (
              <tr key={name} className="border-t border-zinc-100 align-top">
                <th scope="row" className="px-4 py-4 font-mono text-xs font-normal whitespace-nowrap text-zinc-500">
                  {name}
                </th>
                {SIZES.map((size) => (
                  <td key={size} className="px-4 py-2">
                    <DatePicker
                      key={filled}
                      mode="range"
                      size={size}
                      status={status}
                      disabled={disabled}
                      label="Label"
                      defaultValue={filled === "active" ? { from: JUNE_18, to: JUNE_30 } : undefined}
                      helperText={status === "default" ? undefined : HELPER[status]}
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export function DatePickerShowcase() {
  return (
    <ComponentSection
      id="date-picker"
      index="05"
      title="Date picker"
      description="A date field and the calendar it opens, from the Figma components “Svitzer_date_picker” and “Switzer_date_picker_elements”. Pick one date or a range, type a date as dd/mm/yyyy, or click the month name to jump to another year."
      stats={[
        [5, "calendar variants"],
        [2, "sizes"],
        [3, "statuses"],
        [28, "field variants"],
      ]}
    >
      <SubSection id="date-picker-try" title="Try it">
        <DatePickerPlayground />
      </SubSection>
      <SubSection
        id="date-picker-calendars"
        title="Calendar variants"
        note="The five variants of Svitzer_date_picker, set to the dates in the Figma file. Arrow keys move between days, Page Up and Page Down between months."
      >
        <CalendarVariants />
      </SubSection>
      <SubSection
        id="date-picker-fields"
        title="Field states"
        note="The same grid as Switzer_date_picker_elements. Focus (and Warning_Focus, Error_Focus) is live: click into a field."
      >
        <FieldMatrix />
      </SubSection>
      <SubSection id="date-picker-mapping" title="From Figma to code">
        <MappingTable rows={MAPPING} />
      </SubSection>
    </ComponentSection>
  )
}
