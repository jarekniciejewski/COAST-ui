import { useState } from "react"

import { CHECKBOX_CATEGORIES, Checkbox, type CheckboxCategory } from "@/components/ui/checkbox"
import { Checks, Choice, ComponentSection, MappingTable, Playground, SubSection, TextSetting } from "./shared"

const SIZES = ["sm", "md"] as const
const TONES = ["default", "warning", "destructive"] as const
const CATEGORY_OPTIONS = ["none", ...CHECKBOX_CATEGORIES.map(([id]) => id)] as const

type Size = (typeof SIZES)[number]
type Tone = (typeof TONES)[number]
type CategoryOption = "none" | CheckboxCategory

const MAPPING = [
  ["Size = sm, md", 'size="sm" (16 px box) · "md" (20 px box)'],
  ["Variant = Primary, Warning, destructive", 'tone="default" · "warning" · "destructive"'],
  ["category = Default, OnWatch, OffWatch, Agency, …", 'category="on-watch" · "off-watch" · "agency" · … (tone="default" only)'],
  ["State = Unchecked, Checked", "checked / defaultChecked (or the person clicking it)"],
  ["State = Indeterminate", "indeterminate"],
  ["State = Hover, Focus, Checked Focus", "Handled by the browser when someone points at it or tabs to it"],
  ["State = Disabled Unchecked, Disabled Checked", "disabled"],
  ["Label · Sub text", 'label="On Watch" · subText="…"'],
  ["message + warning message", 'message="…" (icon added for tone="warning" / "destructive")'],
] as const

const STATES = [
  ["unchecked", false, false, false],
  ["checked", true, false, false],
  ["indeterminate", false, true, false],
  ["disabled", false, false, true],
  ["disabled · checked", true, false, true],
] as const

function CheckboxPlayground() {
  const [size, setSize] = useState<Size>("md")
  const [tone, setTone] = useState<Tone>("default")
  const [category, setCategory] = useState<CategoryOption>("none")
  const [label, setLabel] = useState("Send me shift reminders")
  const [checked, setChecked] = useState(true)
  const [indeterminate, setIndeterminate] = useState(false)
  const [subText, setSubText] = useState(false)
  const [message, setMessage] = useState(false)
  const [disabled, setDisabled] = useState(false)

  const usesCategory = tone === "default" && category !== "none"
  const messageText = tone === "destructive" ? "You need to accept this to continue" : "Reminders go to your work email"
  const attrs = [
    label && `label="${label}"`,
    subText && 'subText="A text message 1 hour before each shift"',
    size !== "sm" && `size="${size}"`,
    tone !== "default" && `tone="${tone}"`,
    usesCategory && `category="${category}"`,
    checked && "defaultChecked",
    indeterminate && "indeterminate",
    message && `message="${messageText}"`,
    disabled && "disabled",
  ].filter(Boolean)
  const code = `<Checkbox\n  ${attrs.join("\n  ")}\n/>`

  return (
    <Playground
      code={code}
      controls={
        <>
          <Choice label="Size" options={SIZES} value={size} onChange={setSize} />
          <Choice label="Tone" options={TONES} value={tone} onChange={setTone} />
          <Choice label="Category (tone default)" options={CATEGORY_OPTIONS} value={category} onChange={setCategory} />
          <TextSetting id="checkbox-label" label="Label" value={label} onChange={setLabel} />
          <Checks
            label="Options"
            items={[
              ["Checked", checked, setChecked],
              ["Indeterminate", indeterminate, setIndeterminate],
              ["Sub text", subText, setSubText],
              ["Message", message, setMessage],
              ["Disabled", disabled, setDisabled],
            ]}
          />
        </>
      }
      preview={
        <div className="flex flex-col items-center gap-4">
          <Checkbox
            id="playground-checkbox"
            size={size}
            tone={tone}
            category={usesCategory ? (category as CheckboxCategory) : undefined}
            label={label || undefined}
            subText={subText ? "A text message 1 hour before each shift" : undefined}
            message={message ? messageText : undefined}
            checked={checked}
            indeterminate={indeterminate}
            disabled={disabled}
            onChange={(e) => {
              setChecked(e.target.checked)
              setIndeterminate(false)
            }}
          />
          <p className="text-xs text-zinc-500">Click it, point at it, or Tab to it and press Space</p>
        </div>
      }
    />
  )
}

function StateGrid() {
  return (
    <div className="overflow-x-auto rounded-xl border border-zinc-200">
      <table className="w-full min-w-[720px] border-collapse text-left">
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
                {STATES.map(([name, checked, indeterminate, disabled]) => (
                  <td key={name} className="px-4 py-3 align-top">
                    <Checkbox
                      size={size}
                      tone={tone}
                      label="Label"
                      defaultChecked={checked}
                      indeterminate={indeterminate}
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

function CategoryGrid() {
  const states = STATES.filter(([name]) => name !== "indeterminate")
  return (
    <div className="overflow-x-auto rounded-xl border border-zinc-200">
      <table className="w-full min-w-[720px] border-collapse text-left">
        <thead className="bg-zinc-50 font-mono text-[11px] tracking-wide text-zinc-500 uppercase">
          <tr>
            <th scope="col" className="px-4 py-3 font-medium">
              category
            </th>
            {states.map(([name]) => (
              <th key={name} scope="col" className="px-4 py-3 font-medium">
                {name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {CHECKBOX_CATEGORIES.map(([id, name]) => (
            <tr key={id} className="border-t border-zinc-100">
              <th scope="row" className="px-4 py-2.5 font-mono text-xs font-normal whitespace-nowrap text-zinc-500">
                {id}
              </th>
              {states.map(([state, checked, , disabled]) => (
                <td key={state} className="px-4 py-2.5">
                  <Checkbox category={id} label={name} defaultChecked={checked} disabled={disabled} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function CheckboxShowcase() {
  return (
    <ComponentSection
      id="checkbox"
      index="03"
      title="Checkbox"
      description="A checkbox with label, sub text and an alert message, from the Figma component “Svitzer check box”. Shift-slot categories tint the box so it matches the roster colors. Point at a box or Tab to it to see the hover and focus states."
      stats={[
        [2, "sizes"],
        [3, "tones"],
        [11, "categories"],
        [8, "Figma states"],
      ]}
    >
      <SubSection id="checkbox-try" title="Try it">
        <CheckboxPlayground />
      </SubSection>
      <SubSection
        id="checkbox-states"
        title="States"
        note="Every tone and size from Figma. Hover, Focus and Checked Focus are live: point at a box or Tab to it."
      >
        <StateGrid />
      </SubSection>
      <SubSection id="checkbox-categories" title="Shift-slot categories" note="Size sm, as in Figma.">
        <CategoryGrid />
      </SubSection>
      <SubSection id="checkbox-mapping" title="From Figma to code">
        <MappingTable rows={MAPPING} />
      </SubSection>
    </ComponentSection>
  )
}
