import { useState, type ReactNode } from "react"
import { Heart, OctagonAlert, TriangleAlert } from "lucide-react"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Checks, Choice, ComponentSection, MappingTable, Playground, SubSection } from "./shared"

const VARIANTS = ["boxed", "bordered", "lifted"] as const
const SIZES = ["sm", "md", "lg"] as const
const TONES = ["default", "warning", "error"] as const

type Variant = (typeof VARIANTS)[number]
type Size = (typeof SIZES)[number]
type Tone = (typeof TONES)[number]

const ICON: Record<Tone, ReactNode> = {
  default: <Heart strokeWidth={1.5} />,
  warning: <TriangleAlert strokeWidth={1.5} />,
  error: <OctagonAlert strokeWidth={1.5} />,
}
const ICON_NAME: Record<Tone, string> = { default: "Heart", warning: "TriangleAlert", error: "OctagonAlert" }

// Sample content for the playground
const TABS = [
  ["all", "All", "42 crew members across all vessels."],
  ["crew", "Crew", "34 seafarers on rotation this month."],
  ["fleet", "Fleet", "11 tugs in the Rotterdam pool."],
  ["other", "Other", "8 people outside the crew rotation."],
] as const

const MAPPING = [
  ["Svitzer Tabs · Property 1 = Boxed / Bordered / Lifted tabs", 'variant="boxed" · "bordered" · "lifted" (on <Tabs>)'],
  ["Tab item · size = sm, md, lg", 'size="sm" (28 px) · "md" (30 px) · "lg" (32 px) (on <Tabs>)'],
  ["Tab item · State = Active", "The selected tab: value / defaultValue on <Tabs>"],
  ["State = Hover, Focus", "Handled by the browser when someone points at or tabs to a tab"],
  ["State = disabled", "disabled (on <TabsTrigger>)"],
  ["State = warning … / error …", 'tone="warning" · "error" (on <TabsTrigger>)'],
  ["Tab Text · Has Icon + icon swap", "children · icon={<Heart />}"],
  [".Tab / Corner (Lifted)", "Drawn by the component under a selected, hovered or focused lifted tab"],
] as const

function TabsPlayground() {
  const [variant, setVariant] = useState<Variant>("lifted")
  const [size, setSize] = useState<Size>("md")
  const [tone, setTone] = useState<Tone>("default")
  const [icon, setIcon] = useState(false)
  const [disabled, setDisabled] = useState(false)

  const triggerAttrs = [tone !== "default" && `tone="${tone}"`, icon && `icon={<${ICON_NAME[tone]} />}`].filter(Boolean).join(" ")
  const t = triggerAttrs ? " " + triggerAttrs : ""
  const code = `<Tabs defaultValue="all"${variant !== "lifted" ? ` variant="${variant}"` : ""}${size !== "md" ? ` size="${size}"` : ""}>
  <TabsList aria-label="Crew list">
    <TabsTrigger value="all"${t}>All</TabsTrigger>
    <TabsTrigger value="crew"${t}>Crew</TabsTrigger>
    <TabsTrigger value="fleet"${t}${disabled ? " disabled" : ""}>Fleet</TabsTrigger>
    <TabsTrigger value="other"${t}>Other</TabsTrigger>
  </TabsList>
  <TabsContent value="all">…</TabsContent>
</Tabs>`

  return (
    <Playground
      code={code}
      controls={
        <>
          <Choice label="Style" options={VARIANTS} value={variant} onChange={setVariant} />
          <Choice label="Size" options={SIZES} value={size} onChange={setSize} />
          <Choice label="Tone" options={TONES} value={tone} onChange={setTone} />
          <Checks
            label="Options"
            items={[
              ["Icon", icon, setIcon],
              ["Disable “Fleet”", disabled, setDisabled],
            ]}
          />
        </>
      }
      preview={
        <div className="w-full max-w-md self-start rounded-md border border-zinc-200 bg-background">
          <Tabs defaultValue="all" variant={variant} size={size}>
            <TabsList aria-label="Crew list" className={variant === "boxed" ? "p-3" : "px-3 pt-3"}>
              {TABS.map(([value, label]) => (
                <TabsTrigger
                  key={value}
                  value={value}
                  tone={tone}
                  icon={icon ? ICON[tone] : undefined}
                  disabled={disabled && value === "fleet"}
                >
                  {label}
                </TabsTrigger>
              ))}
            </TabsList>
            {TABS.map(([value, label, text]) => (
              <TabsContent key={value} value={value} className="p-4 text-sm text-muted-foreground">
                <p className="mb-1 text-base font-medium text-field-foreground">{label}</p>
                {text}
              </TabsContent>
            ))}
          </Tabs>
        </div>
      }
    />
  )
}

function TabsMatrix() {
  const [size, setSize] = useState<Size>("md")
  return (
    <div className="flex flex-col gap-4">
      <Choice label="Size" options={SIZES} value={size} onChange={setSize} />
      <div className="overflow-x-auto rounded-xl border border-zinc-200">
        <table className="w-full min-w-[640px] border-collapse text-left">
          <thead className="bg-zinc-50 font-mono text-[11px] tracking-wide text-zinc-500 uppercase">
            <tr>
              {["style · tone", "tabs (2nd selected, 4th disabled)"].map((h) => (
                <th key={h} scope="col" className="px-4 py-3 font-medium">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {VARIANTS.flatMap((variant) =>
              TONES.map((tone, i) => (
                <tr key={`${variant}-${tone}`} className={i === 0 ? "border-t border-zinc-300" : "border-t border-zinc-100"}>
                  <th scope="row" className="px-4 py-4 font-mono text-xs font-normal whitespace-nowrap text-zinc-500">
                    {variant} · {tone}
                  </th>
                  <td className="px-4 py-4">
                    <Tabs defaultValue="b" variant={variant} size={size}>
                      <TabsList aria-label={`${variant} ${tone} example`} className="w-max">
                        {["a", "b", "c", "d"].map((v) => (
                          <TabsTrigger key={v} value={v} tone={tone} icon={ICON[tone]} disabled={v === "d"}>
                            Tab
                          </TabsTrigger>
                        ))}
                      </TabsList>
                    </Tabs>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export function TabsShowcase() {
  return (
    <ComponentSection
      id="tabs"
      index="06"
      title="Tabs"
      description="Tabs from the Figma components “Svitzer Tabs” and “Svitzer Tabs / Tab item”, in Boxed, Bordered and Lifted styles. Click a tab, or move between tabs with the arrow keys, Home and End."
      stats={[
        [3, "styles"],
        [3, "sizes"],
        [3, "tones"],
        [105, "Figma variants"],
      ]}
    >
      <SubSection id="tabs-try" title="Try it">
        <TabsPlayground />
      </SubSection>
      <SubSection
        id="tabs-variants"
        title="All variants"
        note="Every style in every tone. Hover, focus and selecting are live: point at a tab, Tab into a row, or click."
      >
        <TabsMatrix />
      </SubSection>
      <SubSection id="tabs-mapping" title="From Figma to code">
        <MappingTable rows={MAPPING} />
      </SubSection>
    </ComponentSection>
  )
}
