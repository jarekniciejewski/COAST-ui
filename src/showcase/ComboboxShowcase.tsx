import { useState } from "react"

import { Combobox, type ComboboxOption } from "@/components/ui/combobox"
import { Checks, Choice, ComponentSection, MappingTable, Playground, SubSection, TextSetting } from "./shared"

const SIZES = ["md", "sm"] as const
const STATUSES = ["default", "warning", "error"] as const
const MODES = ["single", "multiple"] as const

type Size = (typeof SIZES)[number]
type Status = (typeof STATUSES)[number]
type Mode = (typeof MODES)[number]

// Sample data
const OPERATIONS: ComboboxOption[] = [
  { value: "rotterdam", label: "Rotterdam", description: "Netherlands · 11 tugs" },
  { value: "antwerp", label: "Antwerp", description: "Belgium · 7 tugs" },
  { value: "gothenburg", label: "Gothenburg", description: "Sweden · 6 tugs" },
  { value: "felixstowe", label: "Felixstowe", description: "United Kingdom · 9 tugs" },
  { value: "hamburg", label: "Hamburg", description: "Germany · 8 tugs" },
  { value: "aarhus", label: "Aarhus", description: "Denmark · 4 tugs" },
  { value: "le-havre", label: "Le Havre", description: "France · 5 tugs" },
]
const TYPES: ComboboxOption[] = [
  { value: "harbour", label: "Harbour tug" },
  { value: "escort", label: "Escort tug" },
  { value: "terminal", label: "Terminal tug" },
  { value: "salvage", label: "Salvage vessel" },
  { value: "pilot", label: "Pilot boat" },
  { value: "crew-transfer", label: "Crew transfer" },
]

const HELPER: Record<Status, string> = {
  default: "Shown in the crew planner",
  warning: "This operation has no open shifts",
  error: "Choose an operation",
}

const MAPPING = [
  ["Switzer_combobox · Size = md, sm", 'size="md" (36 px) · "sm" (32 px)'],
  ["State = warning, error", 'status="warning" · "error"'],
  ["State = hover, focus, warning_hover, …_focus", "Handled by the browser; the focus ring also shows while the list is open"],
  ["State = disabled", "disabled"],
  ["Variants = Inactive / Active", "Placeholder until a value is picked"],
  ["Top · Label, Top right label", 'label="…" · topRightLabel="…"'],
  ["Bottom · Bottom left label (+ icon), Bottom right label", 'helperText="…" · bottomRightLabel="…"'],
  ["Svitzer_combobox_open · search, option list, Clear selection", "Opens on click or arrow keys; searchPlaceholder, emptyText, clearable"],
  ["Show Badges (badge1–4)", "multiple: picked values show as removable badges"],
  ["Option sub-label (hidden by default)", "description on each option"],
] as const

function ComboboxPlayground() {
  const [mode, setMode] = useState<Mode>("single")
  const [size, setSize] = useState<Size>("md")
  const [status, setStatus] = useState<Status>("default")
  const [label, setLabel] = useState("Operation")
  const [helper, setHelper] = useState(true)
  const [descriptions, setDescriptions] = useState(true)
  const [disabled, setDisabled] = useState(false)

  const options = mode === "single" ? OPERATIONS.map((o) => (descriptions ? o : { ...o, description: undefined })) : TYPES
  const attrs = [
    mode === "multiple" && "multiple",
    label && `label="${label}"`,
    `options={${mode === "single" ? "operations" : "vesselTypes"}}`,
    size !== "md" && `size="${size}"`,
    status !== "default" && `status="${status}"`,
    helper && `helperText="${HELPER[status]}"`,
    disabled && "disabled",
  ].filter(Boolean)
  const code = `<Combobox\n  ${attrs.join("\n  ")}\n/>`

  const shared = {
    label: label || undefined,
    size,
    status,
    helperText: helper ? HELPER[status] : undefined,
    disabled,
    options,
  }

  return (
    <Playground
      code={code}
      controls={
        <>
          <Choice label="Mode" options={MODES} value={mode} onChange={setMode} />
          <Choice label="Size" options={SIZES} value={size} onChange={setSize} />
          <Choice label="Status" options={STATUSES} value={status} onChange={setStatus} />
          <TextSetting id="combobox-label" label="Label" value={label} onChange={setLabel} />
          <Checks
            label="Options"
            items={[
              ["Helper text", helper, setHelper],
              ["Option descriptions", descriptions, setDescriptions],
              ["Disabled", disabled, setDisabled],
            ]}
          />
        </>
      }
      preview={
        // Room below the field for the open list
        <div className="flex min-h-[420px] w-full flex-col items-center gap-3 self-start">
          {mode === "single" ? (
            <Combobox key="single" {...shared} placeholder="Select operation" searchPlaceholder="Search operations" />
          ) : (
            <Combobox
              key="multiple"
              multiple
              {...shared}
              placeholder="Select types"
              searchPlaceholder="Search types"
              defaultValue={["harbour", "escort"]}
            />
          )}
          <p className="text-xs text-zinc-500">Click it or Tab to it and press the down arrow</p>
        </div>
      }
    />
  )
}

function ComboboxMatrix() {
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
                    <Combobox
                      key={filled}
                      size={size}
                      status={status}
                      disabled={disabled}
                      label="Label"
                      placeholder="Select filter"
                      options={OPERATIONS}
                      defaultValue={filled === "active" ? "rotterdam" : undefined}
                      helperText="Bottom left label"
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

export function ComboboxShowcase() {
  return (
    <ComponentSection
      id="combobox"
      index="07"
      title="Combobox"
      description="A select with search, from the Figma components “Switzer_combobox” and “Svitzer_combobox_open”. Pick one value, or several with multiple; type in the open list to filter it."
      stats={[
        [2, "sizes"],
        [3, "statuses"],
        [2, "modes"],
        [40, "field variants"],
      ]}
    >
      <SubSection id="combobox-try" title="Try it">
        <ComboboxPlayground />
      </SubSection>
      <SubSection
        id="combobox-fields"
        title="Field states"
        note="The same grid as Switzer_combobox. Hover and focus (and warning_hover, error_focus, …) are live: point at or Tab into a field."
      >
        <ComboboxMatrix />
      </SubSection>
      <SubSection id="combobox-mapping" title="From Figma to code">
        <MappingTable rows={MAPPING} />
      </SubSection>
    </ComponentSection>
  )
}
