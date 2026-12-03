import { useEffect, useRef, useState, type KeyboardEvent } from "react"
import { CalendarDays, CalendarX, Ship, ShipWheel, UsersRound } from "lucide-react"

import { Avatar, StatusIndicator, type AvatarStatus } from "@/components/ui/avatar"
import { MenuItem } from "@/components/ui/menu-item"
import { TopNavbar, type TopNavbarItem } from "@/components/ui/top-navbar"
import { Choice, CodeSnippet, ComponentSection, MappingTable, SubSection } from "./shared"

const ICON = { strokeWidth: 1.5 } as const

// Sample data
const ITEMS: TopNavbarItem[] = [
  { id: "absence", label: "Absence Management", icon: <CalendarX {...ICON} /> },
  { id: "crew-management", label: "Crew Management", icon: <CalendarDays {...ICON} /> },
  { id: "crew", label: "Crew", icon: <UsersRound {...ICON} /> },
  { id: "fleet", label: "Fleet", icon: <Ship {...ICON} /> },
  { id: "other", label: "Other", icon: <ShipWheel {...ICON} /> },
]

const SCREENS: Record<string, { note: string; cards: [string, [string, string][]][] }> = {
  absence: {
    note: "Requests waiting for a decision this week.",
    cards: [
      ["Waiting for approval", [["Sick leave · Lars Jensen", "Rotterdam"], ["Annual leave · Mia Ortega", "Gothenburg"], ["Family leave · Tom Hale", "Felixstowe"]]],
      ["This week", [["Approved", "12"], ["Declined", "2"], ["Open", "5"]]],
    ],
  },
  "crew-management": {
    note: "Rosters and open shifts across operations.",
    cards: [
      ["Open shifts", [["Svitzer Mars · Night", "Rotterdam"], ["Svitzer Thor · Weekend", "Gothenburg"]]],
      ["Roster status", [["Published", "8 of 10"], ["Draft", "2"]]],
    ],
  },
  crew: {
    note: "People, roles and certificates.",
    cards: [
      ["On duty now", [["Masters", "14"], ["Engineers", "11"], ["Deckhands", "29"]]],
      ["Certificates expiring", [["Medical · Mia Ortega", "21 days"], ["STCW · Omar Diaz", "34 days"]]],
    ],
  },
  fleet: {
    note: "Vessels and where they are.",
    cards: [
      ["In operation", [["Svitzer Mars", "Rotterdam"], ["Svitzer Thor", "Gothenburg"], ["Svitzer Njal", "Antwerp"]]],
      ["Maintenance", [["Svitzer Ingrid", "Dry dock until 18 Dec"]]],
    ],
  },
  other: {
    note: "Settings, reports and tools.",
    cards: [
      ["Reports", [["Monthly hours", "Ready"], ["Overtime", "Ready"]]],
      ["Settings", [["Operations", "4"], ["User roles", "6"]]],
    ],
  },
}

const STATUSES = ["online", "away", "busy", "offline"] as const satisfies readonly AvatarStatus[]
const WIDTHS = ["full", "880", "720", "400"] as const
const FACES = ["icon", "initials"] as const

const CODE = `<TopNavbar
  items={[
    { id: "absence", label: "Absence Management", icon: <CalendarX /> },
    { id: "crew", label: "Crew", icon: <UsersRound />, href: "/crew" },
    …
  ]}
  value={section}
  onValueChange={setSection}
  account={<Avatar variant="navbar" alt="Viktor Berg" />}
/>`

const MAPPING = [
  ["Top Navbar · Theme = Dark", "<TopNavbar />: 60px, bg-popover-foreground, padding 12/32"],
  ["Svitzer Logo", "logo (defaults to <SvitzerLogo />, white), logoHref"],
  ["Row of Menu Items", "items, value / defaultValue, onValueChange"],
  ["Avatar in the bar (34px, white ring)", 'account={<Avatar variant="navbar" />}'],
  ["Menu Item · State = Default / Hovered / Selected", "<MenuItem selected />; hover is real"],
  ["Menu Item · left-icon", "icon={<CalendarX />}"],
  ["Avatar · Shape = Circle / Rounded", 'shape="circle" · "rounded"'],
  ["Avatar · Type = Image / Placeholder Initials / Placeholder Icon", 'src="…" · initials="VB" · neither'],
  ["Avatar · Ring, Indicator", "ring, status"],
  ["Modifier / Indicator · Online / Away / Busy / Offline", 'status="online" · "away" · "busy" · "offline"'],
] as const

const label = (s: string) => s[0].toUpperCase() + s.slice(1)

/** Sample account button: the avatar opens a small status menu. Not part of the library. */
function AccountMenu({
  face,
  status,
  onStatusChange,
}: {
  face: (typeof FACES)[number]
  status: AvatarStatus
  onStatusChange: (s: AvatarStatus) => void
}) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    rootRef.current?.querySelector<HTMLButtonElement>('[aria-checked="true"]')?.focus()
    const onPointer = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener("pointerdown", onPointer)
    return () => document.removeEventListener("pointerdown", onPointer)
  }, [open])

  function onKeyDown(e: KeyboardEvent) {
    const items = [...(rootRef.current?.querySelectorAll<HTMLButtonElement>('[role="menuitemradio"]') ?? [])]
    const i = items.indexOf(document.activeElement as HTMLButtonElement)
    if (e.key === "Escape") {
      setOpen(false)
      buttonRef.current?.focus()
    } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault()
      items[(i + (e.key === "ArrowDown" ? 1 : items.length - 1)) % items.length]?.focus()
    }
  }

  return (
    <div ref={rootRef} className="relative" onKeyDown={onKeyDown}>
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="cursor-pointer rounded-full outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-4 focus-visible:ring-offset-popover-foreground"
      >
        <Avatar variant="navbar" initials={face === "initials" ? "VB" : undefined} status={status} alt="Viktor Berg" />
        <span className="sr-only">. Change status</span>
      </button>
      {open && (
        <div
          role="menu"
          aria-label="Your status"
          className="absolute top-[46px] right-0 z-30 min-w-48 rounded-(--radius-6) bg-white p-1.5 text-sm text-field-foreground shadow-(--dropdown-shadow)"
        >
          <p className="px-2.5 pt-1 pb-1.5 text-xs font-medium text-muted-foreground">Your status</p>
          {STATUSES.map((s) => (
            <button
              key={s}
              type="button"
              role="menuitemradio"
              aria-checked={s === status}
              onClick={() => {
                onStatusChange(s)
                setOpen(false)
                buttonRef.current?.focus()
              }}
              className="flex w-full cursor-pointer items-center gap-2.5 rounded-(--radius-6) px-2.5 py-2 text-left outline-none hover:bg-muted focus-visible:bg-muted aria-checked:font-semibold"
            >
              <StatusIndicator status={s} />
              {label(s)}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function TopNavbarDemo() {
  const [section, setSection] = useState("absence")
  const [status, setStatus] = useState<AvatarStatus>("online")
  const [face, setFace] = useState<(typeof FACES)[number]>("icon")
  const [width, setWidth] = useState<(typeof WIDTHS)[number]>("full")
  const item = ITEMS.find((i) => i.id === section) ?? ITEMS[0]
  const screen = SCREENS[item.id]

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-5 rounded-xl border border-zinc-200 p-5 sm:grid-cols-3">
        <Choice label="Avatar" options={FACES} value={face} onChange={setFace} />
        <Choice label="Status" options={STATUSES} value={status} onChange={setStatus} />
        <Choice label="Width (px)" options={WIDTHS} value={width} onChange={setWidth} />
      </div>

      <div className="overflow-x-auto">
        <div
          className="mx-auto overflow-hidden rounded-xl border border-zinc-200 bg-muted transition-[max-width] duration-300"
          style={{ maxWidth: width === "full" ? undefined : `${width}px` }}
        >
          <TopNavbar
            items={ITEMS}
            value={section}
            onValueChange={setSection}
            logoHref="#/top-navbar"
            onLogoClick={(e) => {
              e.preventDefault()
              setSection("absence")
            }}
            account={<AccountMenu face={face} status={status} onStatusChange={setStatus} />}
          />
          <main aria-live="polite" className="grid min-h-72 content-start gap-5 p-6 text-field-foreground sm:grid-cols-2">
            <div className="sm:col-span-2">
              <h3 className="flex items-center gap-2.5 text-2xl font-semibold tracking-tight [&_svg]:size-[26px] [&_svg]:text-popover-foreground">
                {item.icon}
                {item.label}
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">{screen.note}</p>
            </div>
            {screen.cards.map(([title, rows]) => (
              <div key={title} className="rounded-(--radius-6) border border-border-muted bg-white px-4 py-3 text-sm">
                <p className="mb-1.5 text-[13px] font-medium text-muted-foreground">{title}</p>
                {rows.map(([a, b]) => (
                  <div key={a} className="flex justify-between gap-4 border-t border-zinc-100 py-1.5 first-of-type:border-t-0">
                    <span>{a}</span>
                    <span className="text-right">{b}</span>
                  </div>
                ))}
              </div>
            ))}
          </main>
        </div>
      </div>
      <div className="overflow-hidden rounded-xl border border-zinc-200">
        <CodeSnippet code={CODE} />
      </div>
    </div>
  )
}

export function TopNavbarShowcase() {
  return (
    <ComponentSection
      id="top-navbar"
      index="10"
      title="Top Navbar"
      description="The navy app bar from the Figma component “Top Navbar”, built from the new Svitzer logo, Menu Item and Avatar components. It narrows with the space it gets: labels hide first, then the items fold into a menu."
      stats={[
        [5, "sample sections"],
        [3, "menu item states"],
        [24, "avatar variants"],
        [4, "status types"],
      ]}
    >
      <SubSection
        id="top-navbar-try"
        title="Try it"
        note="Pick a section, Tab through the items, and set a status from the avatar. Change the width to see it narrow. Sample screen and people."
      >
        <TopNavbarDemo />
      </SubSection>

      <SubSection id="menu-item-states" title="Menu Item" note="Figma “Menu Item”: 36px, 8/16 padding, 22px icon, SM/Medium. On a light screen and in the navbar.">
        <div className="overflow-x-auto rounded-xl border border-zinc-200">
          <table className="w-full min-w-[620px] border-collapse text-left text-sm">
            <thead className="font-mono text-[11px] tracking-wide text-zinc-500 uppercase">
              <tr>
                {["state", 'surface="light"', 'surface="dark" (navbar)'].map((h) => (
                  <th key={h} scope="col" className="px-4 py-3 font-medium">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {(["Default", "Hovered", "Selected"] as const).map((state) => {
                const hover = state === "Hovered" ? "bg-(--opacity-secondary-20)" : undefined
                return (
                  <tr key={state} className="border-t border-zinc-100">
                    <th scope="row" className="px-4 py-3 font-mono text-xs font-normal text-zinc-500">
                      {state}
                    </th>
                    <td className="px-4 py-3">
                      <MenuItem icon={<CalendarDays {...ICON} />} selected={state === "Selected"} className={hover} tabIndex={-1}>
                        Roster
                      </MenuItem>
                    </td>
                    <td className="px-4 py-3">
                      <div className="inline-flex rounded-(--radius-6) bg-popover-foreground p-3">
                        <MenuItem surface="dark" icon={<CalendarDays {...ICON} />} selected={state === "Selected"} className={hover} tabIndex={-1}>
                          Roster
                        </MenuItem>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </SubSection>

      <SubSection
        id="avatar"
        title="Avatar"
        note="Figma “Avatar”: Circle or Rounded; a photo, initials or the user icon; with or without the ring and the status dot. The photo falls back to the icon if it doesn't load."
      >
        <div className="overflow-x-auto rounded-xl border border-zinc-200">
          <table className="w-full min-w-[560px] border-collapse text-left text-sm">
            <thead className="font-mono text-[11px] tracking-wide text-zinc-500 uppercase">
              <tr>
                {["shape", "initials", "icon", "ring", "ring + status"].map((h) => (
                  <th key={h} scope="col" className="px-4 py-3 font-medium">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {(["circle", "rounded"] as const).map((shape) => (
                <tr key={shape} className="border-t border-zinc-100">
                  <th scope="row" className="px-4 py-4 font-mono text-xs font-normal text-zinc-500">
                    {shape}
                  </th>
                  <td className="px-4 py-4">
                    <Avatar shape={shape} initials="VB" alt="Viktor Berg" />
                  </td>
                  <td className="px-4 py-4">
                    <Avatar shape={shape} alt="Viktor Berg" />
                  </td>
                  <td className="px-4 py-4">
                    <Avatar shape={shape} ring initials="VB" alt="Viktor Berg" />
                  </td>
                  <td className="px-4 py-4">
                    <Avatar shape={shape} ring status="online" initials="VB" alt="Viktor Berg" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
          {STATUSES.map((s) => (
            <span key={s} className="inline-flex items-center gap-2">
              <StatusIndicator status={s} />
              {label(s)}
            </span>
          ))}
        </div>
        <pre className="overflow-x-auto rounded-xl bg-zinc-50 p-4 font-mono text-[13px] text-zinc-600">{`<Avatar src="/people/viktor.jpg" alt="Viktor Berg" />
<Avatar initials="VB" alt="Viktor Berg" shape="rounded" />
<Avatar alt="Viktor Berg" ring status="busy" />`}</pre>
      </SubSection>

      <SubSection id="top-navbar-mapping" title="From Figma to code">
        <MappingTable rows={MAPPING} />
      </SubSection>
    </ComponentSection>
  )
}
