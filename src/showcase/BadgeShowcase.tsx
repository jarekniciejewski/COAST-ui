import { useState } from "react"
import { Star } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { DotBadge } from "@/components/ui/dot-badge"
import { Checks, Choice, ComponentSection, MappingTable, Playground, SubSection, TextSetting } from "./shared"

const VARIANTS = ["primary", "warning", "destructive", "canceled", "success"] as const
const SIZES = ["sm", "md", "lg"] as const

type Variant = (typeof VARIANTS)[number]
type Size = (typeof SIZES)[number]

// Sample data
const FILTERS = ["Rotterdam", "Harbour tug", "Night watch", "Masters", "Engineers", "Deckhands"]
const CERTIFICATES: readonly (readonly [string, string, Variant, string])[] = [
  ["Basic safety (STCW)", "Lars Jensen · valid until 2028", "primary", "Valid"],
  ["Medical certificate", "Mia Ortega · expires in 21 days", "warning", "Expiring"],
  ["Fire-fighting", "Tom Hale · expired on 30 Nov", "destructive", "Expired"],
  ["Survival craft", "Nina Berg · course dropped", "canceled", "Cancelled"],
  ["Advanced fire-fighting", "Omar Diaz · renewed today", "success", "Approved"],
]

const MAPPING = [
  ["Style = Primary, Warning, Destructive, Canceled, Success", 'variant="primary" · "warning" · "destructive" · "canceled" · "success"'],
  ["Size = sm, md, lg", 'size="sm" (20 px) · "md" (22 px) · "lg" (26 px)'],
  ["Status = Hover, Focus", "Handled by the browser on removable badges (onRemove)"],
  ["Left Icon + icon swap", "icon={<Star />}"],
  ["Avatar", "avatar={<img … />} or initials"],
  ["Closable", "onRemove={() => …} shows the x button"],
  ["label", "The text between <Badge> and </Badge>"],
] as const

function BadgePlayground() {
  const [variant, setVariant] = useState<Variant>("primary")
  const [size, setSize] = useState<Size>("md")
  const [label, setLabel] = useState("Badge")
  const [icon, setIcon] = useState(true)
  const [avatar, setAvatar] = useState(false)
  const [closable, setClosable] = useState(false)
  const [removed, setRemoved] = useState(false)

  const text = label || "Badge"
  const attrs = [
    variant !== "primary" && `variant="${variant}"`,
    size !== "md" && `size="${size}"`,
    icon && "icon={<Star />}",
    avatar && 'avatar="CR"',
    closable && "onRemove={() => remove()}",
  ].filter(Boolean)
  const code = `<Badge${attrs.length ? " " + attrs.join(" ") : ""}>${text}</Badge>`

  return (
    <Playground
      code={code}
      controls={
        <>
          <Choice label="Style" options={VARIANTS} value={variant} onChange={setVariant} />
          <Choice label="Size" options={SIZES} value={size} onChange={setSize} />
          <TextSetting id="badge-label" label="Label" value={label} onChange={setLabel} />
          <Checks
            label="Options"
            items={[
              ["Left icon", icon, setIcon],
              ["Avatar", avatar, setAvatar],
              ["Closable", closable, (v) => (setClosable(v), setRemoved(false))],
            ]}
          />
        </>
      }
      preview={
        <div className="flex flex-col items-center gap-3">
          {removed ? (
            <button type="button" className="text-sm text-zinc-500 underline underline-offset-2" onClick={() => setRemoved(false)}>
              Removed. Show it again
            </button>
          ) : (
            <Badge
              variant={variant}
              size={size}
              icon={icon ? <Star strokeWidth={1.5} /> : undefined}
              avatar={avatar ? "CR" : undefined}
              onRemove={closable ? () => setRemoved(true) : undefined}
            >
              {text}
            </Badge>
          )}
          <p className="text-xs text-zinc-500">{closable ? "Hover it, Tab to the x, or press it" : "Turn on Closable to try hover and focus"}</p>
        </div>
      }
    />
  )
}

function BadgeExamples() {
  const [on, setOn] = useState(FILTERS.slice(0, 3))
  const off = FILTERS.filter((f) => !on.includes(f))
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <div className="rounded-xl border border-zinc-200 p-5">
        <p className="mb-3 text-sm font-semibold">Crew filters</p>
        <div className="flex min-h-[26px] flex-wrap gap-1.5" aria-live="polite">
          {on.length === 0 && <span className="text-sm text-zinc-500">No filters</span>}
          {on.map((f) => (
            <Badge key={f} onRemove={() => setOn(on.filter((x) => x !== f))}>
              {f}
            </Badge>
          ))}
        </div>
        {off.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-zinc-200 pt-3 text-xs text-zinc-500">
            Add:
            {off.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setOn([...on, f])}
                className="h-[22px] rounded-md border border-dashed border-input px-2 font-medium hover:border-ring"
              >
                + {f}
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="rounded-xl border border-zinc-200 p-5">
        <p className="mb-1 text-sm font-semibold">Certificates</p>
        <ul className="divide-y divide-zinc-200">
          {CERTIFICATES.map(([name, meta, variant, status]) => (
            <li key={name} className="flex items-center justify-between gap-4 py-2 text-sm">
              <span>
                {name}
                <span className="block text-xs text-zinc-500">{meta}</span>
              </span>
              <Badge variant={variant} icon={<Star strokeWidth={1.5} />}>
                {status}
              </Badge>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

function BadgeMatrix() {
  return (
    <div className="overflow-x-auto rounded-xl border border-zinc-200">
      <table className="w-full min-w-[560px] border-collapse text-left">
        <thead className="bg-zinc-50 font-mono text-[11px] tracking-wide text-zinc-500 uppercase">
          <tr>
            {["style", "sm", "md", "lg", "closable"].map((h) => (
              <th key={h} scope="col" className="px-4 py-3 font-medium">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {VARIANTS.map((variant) => (
            <tr key={variant} className="border-t border-zinc-100">
              <th scope="row" className="px-4 py-3 font-mono text-xs font-normal text-zinc-500">
                {variant}
              </th>
              {SIZES.map((size) => (
                <td key={size} className="px-4 py-3">
                  <Badge variant={variant} size={size} icon={<Star strokeWidth={1.5} />}>
                    Badge
                  </Badge>
                </td>
              ))}
              <td className="px-4 py-3">
                <Badge variant={variant} icon={<Star strokeWidth={1.5} />} onRemove={() => {}}>
                  Badge
                </Badge>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function BadgeShowcase() {
  return (
    <ComponentSection
      id="badge"
      index="08"
      title="Badge"
      description="Short labels for statuses and picked values, from the Figma component “Svitzer Badge”. The label stays dark; the outline and icons take the style colour. Removable badges react to hover and focus."
      stats={[
        [5, "styles"],
        [3, "sizes"],
        [3, "states"],
        [45, "Figma variants"],
      ]}
    >
      <SubSection id="badge-try" title="Try it">
        <BadgePlayground />
      </SubSection>
      <SubSection id="badge-examples" title="In use" note="Removable filter badges, as in the multi-select Combobox, and status badges on a list. Sample data.">
        <BadgeExamples />
      </SubSection>
      <SubSection id="badge-variants" title="All variants" note="Every style in every size. The closable column hovers and focuses for real.">
        <BadgeMatrix />
      </SubSection>
      <SubSection
        id="dot-badge"
        title="Dot badge"
        note="From the Figma component “Dot Badge”: an 8px dot in the style colour, with an optional label. On its own it marks something new, like the red dot on the Tasklist bell."
      >
        <div className="flex flex-col gap-4 rounded-xl border border-zinc-200 p-5">
          <div className="flex flex-wrap gap-x-6 gap-y-3">
            {(["primary", "secondary", "info", "success", "warning", "destructive"] as const).map((v) => (
              <DotBadge key={v} variant={v}>
                {v[0].toUpperCase() + v.slice(1)}
              </DotBadge>
            ))}
          </div>
          <pre className="overflow-x-auto font-mono text-[13px] text-zinc-600">{`<DotBadge variant="success">Available</DotBadge>
<DotBadge variant="destructive" />  // a dot on its own`}</pre>
        </div>
      </SubSection>
      <SubSection id="badge-mapping" title="From Figma to code">
        <MappingTable rows={MAPPING} />
      </SubSection>
    </ComponentSection>
  )
}
