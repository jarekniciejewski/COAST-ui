import { useState } from "react"

import { Radio, RadioGroup } from "@/components/ui/radio"
import { Checks, Choice, ComponentSection, MappingTable, Playground, SubSection } from "./shared"

const SIZES = ["sm", "md"] as const
const TONES = ["default", "warning", "destructive"] as const
const LAYOUTS = ["vertical", "horizontal"] as const

type Size = (typeof SIZES)[number]
type Tone = (typeof TONES)[number]
type Layout = (typeof LAYOUTS)[number]

const SHIFTS = [
  ["day", "Day shift", "06:00 – 18:00"],
  ["night", "Night shift", "18:00 – 06:00"],
  ["standby", "Standby", "On call from home"],
] as const

const MAPPING = [
  ["size = sm, md", 'size="sm" (16 px circle) · "md" (20 px circle)'],
  ["status = default, warning, destructive", 'tone="default" · "warning" · "destructive"'],
  ["checked = false, true", "checked / defaultChecked (or the person clicking it)"],
  ["state = Hover, Focus, Pressed", "Handled by the browser when someone points at it, tabs to it or clicks it"],
  ["disabled = true (state = Inactive, Inactive Pressed)", "disabled"],
  ["label · sublabel (showLabel, showSublabel)", 'label="Day shift" · subText="06:00 – 18:00"'],
  ["warning row (Bottom Left label)", 'message="…" (icon added for tone="warning" / "destructive")'],
  ["—", 'RadioGroup + the same name="…" on each radio makes them one group'],
] as const

const STATES = [
  ["unchecked", false, false],
  ["checked", true, false],
  ["disabled", false, true],
  ["disabled · checked", true, true],
] as const

function RadioPlayground() {
  const [size, setSize] = useState<Size>("md")
  const [tone, setTone] = useState<Tone>("default")
  const [layout, setLayout] = useState<Layout>("vertical")
  const [value, setValue] = useState("day")
  const [subText, setSubText] = useState(true)
  const [message, setMessage] = useState(false)
  const [disabled, setDisabled] = useState(false)

  const messageText = tone === "destructive" ? "Pick a shift to continue" : "Night shifts need a manager's approval"
  const attrs = [
    'name="shift"',
    size !== "sm" && `size="${size}"`,
    tone !== "default" && `tone="${tone}"`,
    disabled && "disabled",
  ].filter(Boolean)
  const lines = SHIFTS.map(
    ([id, name, hours], i) =>
      `  <Radio ${attrs.join(" ")} value="${id}" label="${name}"${subText ? ` subText="${hours}"` : ""}${
        id === value ? " defaultChecked" : ""
      }${message && i === SHIFTS.length - 1 ? ` message="${messageText}"` : ""} />`
  )
  const code = `<RadioGroup aria-label="Shift"${layout === "horizontal" ? ' orientation="horizontal"' : ""}>\n${lines.join(
    "\n"
  )}\n</RadioGroup>`

  return (
    <Playground
      code={code}
      controls={
        <>
          <Choice label="Size" options={SIZES} value={size} onChange={setSize} />
          <Choice label="Tone" options={TONES} value={tone} onChange={setTone} />
          <Choice label="Layout" options={LAYOUTS} value={layout} onChange={setLayout} />
          <Checks
            label="Options"
            items={[
              ["Sub text", subText, setSubText],
              ["Message", message, setMessage],
              ["Disabled", disabled, setDisabled],
            ]}
          />
        </>
      }
      preview={
        <div className="flex flex-col items-center gap-4">
          <RadioGroup aria-label="Shift" orientation={layout}>
            {SHIFTS.map(([id, name, hours], i) => (
              <Radio
                key={id}
                name="playground-shift"
                value={id}
                size={size}
                tone={tone}
                label={name}
                subText={subText ? hours : undefined}
                message={message && i === SHIFTS.length - 1 ? messageText : undefined}
                checked={value === id}
                onChange={() => setValue(id)}
                disabled={disabled}
              />
            ))}
          </RadioGroup>
          <p className="text-xs text-zinc-500">Click one, or Tab to the group and use the arrow keys</p>
        </div>
      }
    />
  )
}

function StateGrid() {
  return (
    <div className="overflow-x-auto rounded-xl border border-zinc-200">
      <table className="w-full min-w-[640px] border-collapse text-left">
        <thead className="bg-zinc-50 font-mono text-[11px] tracking-wide text-zinc-500 uppercase">
          <tr>
            <th scope="col" className="px-4 py-3 font-medium">
              tone · size
            </th>
            {STATES.map(([name]) => (
              <th key={name} scope="col" className="px-4 py-3 font-medium">
                {name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {TONES.flatMap((tone) =>
            SIZES.map((size, i) => (
              <tr key={`${tone}-${size}`} className={i === 0 ? "border-t border-zinc-300" : "border-t border-zinc-100"}>
                <th scope="row" className="px-4 py-3 align-top font-mono text-xs font-normal whitespace-nowrap text-zinc-500">
                  {tone} · {size}
                </th>
                {STATES.map(([name, checked, disabled]) => (
                  <td key={name} className="px-4 py-3 align-top">
                    <Radio
                      name={`grid-${tone}-${size}-${name}`}
                      size={size}
                      tone={tone}
                      label="Label"
                      subText={tone === "default" ? "Sublabel" : undefined}
                      defaultChecked={checked}
                      disabled={disabled}
                      message={tone === "default" ? undefined : "alert"}
                    />
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  )
}

export function RadioShowcase() {
  return (
    <ComponentSection
      id="radio"
      index="04"
      title="Radio"
      description="A radio button with label, sublabel and an alert message, from the Figma component “Svitzer radio button”. Point at a radio or Tab to it to see the hover and focus states."
      stats={[
        [2, "sizes"],
        [3, "tones"],
        [28, "Figma variants"],
      ]}
    >
      <SubSection id="radio-try" title="Try it">
        <RadioPlayground />
      </SubSection>
      <SubSection
        id="radio-states"
        title="States"
        note="Every tone and size from Figma. Hover, Focus and Pressed are live: point at a radio, Tab to it or click it."
      >
        <StateGrid />
      </SubSection>
      <SubSection id="radio-mapping" title="From Figma to code">
        <MappingTable rows={MAPPING} />
      </SubSection>
    </ComponentSection>
  )
}
