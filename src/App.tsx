import { useEffect, useState, type ComponentType } from "react"

import { BadgeShowcase } from "@/showcase/BadgeShowcase"
import { ButtonShowcase } from "@/showcase/ButtonShowcase"
import { CheckboxShowcase } from "@/showcase/CheckboxShowcase"
import { ComboboxShowcase } from "@/showcase/ComboboxShowcase"
import { DatePickerShowcase } from "@/showcase/DatePickerShowcase"
import { InputShowcase } from "@/showcase/InputShowcase"
import { RadioShowcase } from "@/showcase/RadioShowcase"
import { TableShowcase } from "@/showcase/TableShowcase"
import { TabsShowcase } from "@/showcase/TabsShowcase"
import { TasklistShowcase } from "@/showcase/TasklistShowcase"
import { TopNavbarShowcase } from "@/showcase/TopNavbarShowcase"

type Page = { id: string; name: string; Showcase: ComponentType }

// One page per component. The first one is the start page.
const PAGES: readonly Page[] = [
  { id: "button", name: "Button", Showcase: ButtonShowcase },
  { id: "input", name: "Input", Showcase: InputShowcase },
  { id: "checkbox", name: "Checkbox", Showcase: CheckboxShowcase },
  { id: "radio", name: "Radio", Showcase: RadioShowcase },
  { id: "date-picker", name: "Date picker", Showcase: DatePickerShowcase },
  { id: "tabs", name: "Tabs", Showcase: TabsShowcase },
  { id: "combobox", name: "Combobox", Showcase: ComboboxShowcase },
  { id: "badge", name: "Badge", Showcase: BadgeShowcase },
  { id: "tasklist", name: "Tasklist", Showcase: TasklistShowcase },
  { id: "top-navbar", name: "Top Navbar", Showcase: TopNavbarShowcase },
  { id: "table", name: "Table", Showcase: TableShowcase },
]

/*
 * Pages live after the # in the address (…/COAST-ui/#/input), so they work on GitHub Pages
 * without any server setup, and back/forward and shared links work as usual.
 * The old one-page anchors (#input) still open the right page.
 */
const href = (page: Page) => (page === PAGES[0] ? "#/" : `#/${page.id}`)

function pageFromHash(): Page {
  const id = window.location.hash.replace(/^#\/?/, "").split(/[/?]/)[0]
  return PAGES.find((p) => p.id === id) ?? PAGES[0]
}

function useCurrentPage() {
  const [page, setPage] = useState(pageFromHash)

  useEffect(() => {
    const onChange = () => {
      setPage(pageFromHash())
      window.scrollTo({ top: 0 })
    }
    window.addEventListener("hashchange", onChange)
    return () => window.removeEventListener("hashchange", onChange)
  }, [])

  useEffect(() => {
    document.title = page === PAGES[0] ? "COAST UI" : `${page.name} · COAST UI`
  }, [page])

  return page
}

export default function App() {
  const page = useCurrentPage()
  const index = PAGES.indexOf(page)
  const previous = PAGES[index - 1]
  const next = PAGES[index + 1]
  const { Showcase } = page

  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-16 px-4 py-10 md:px-6">
      <header className="flex flex-col gap-4">
        <p className="font-mono text-xs tracking-wider text-zinc-500 uppercase">Design system</p>
        <h1 className="text-4xl font-bold tracking-tight text-balance">
          <a href="#/" className="hover:underline hover:underline-offset-4">
            COAST UI
          </a>
        </h1>
        <p className="max-w-[64ch] text-zinc-600">
          COAST components built with React, shadcn/ui and Tailwind CSS from the COAST Figma file. Colors, spacing and
          type come from the same tokens as the Figma variables.
        </p>
        <nav aria-label="Components" className="flex flex-wrap items-center gap-2 text-sm">
          {PAGES.map((p) => {
            const current = p === page
            return (
              <a
                key={p.id}
                href={href(p)}
                aria-current={current ? "page" : undefined}
                className={
                  current
                    ? "rounded-md border border-primary bg-primary px-3 py-1.5 font-medium text-primary-foreground"
                    : "rounded-md border border-zinc-200 px-3 py-1.5 font-medium hover:border-zinc-400"
                }
              >
                {p.name}
              </a>
            )
          })}
          <a
            className="ml-auto text-zinc-500 underline underline-offset-2 hover:text-foreground"
            href="https://github.com/jarekniciejewski/COAST-ui"
          >
            Source on GitHub
          </a>
        </nav>
      </header>

      {/* key: a fresh page each time, so playground settings don't carry over between components */}
      <Showcase key={page.id} />

      <nav aria-label="Previous and next component" className="flex flex-wrap justify-between gap-4 border-t border-zinc-200 pt-6 text-sm">
        {previous ? (
          <a href={href(previous)} className="flex flex-col gap-0.5 hover:underline hover:underline-offset-2">
            <span className="text-xs text-zinc-500">Previous</span>
            <span className="font-medium">← {previous.name}</span>
          </a>
        ) : (
          <span />
        )}
        {next && (
          <a href={href(next)} className="ml-auto flex flex-col items-end gap-0.5 hover:underline hover:underline-offset-2">
            <span className="text-xs text-zinc-500">Next</span>
            <span className="font-medium">{next.name} →</span>
          </a>
        )}
      </nav>

      <section className="flex flex-col gap-4" aria-labelledby="run-locally">
        <h2 id="run-locally" className="text-xl font-semibold">
          Run it locally
        </h2>
        <pre className="overflow-x-auto rounded-xl bg-zinc-50 p-4 font-mono text-[13px] leading-relaxed">
          {`git clone https://github.com/jarekniciejewski/COAST-ui.git
cd COAST-ui
npm install
npm run dev`}
        </pre>
      </section>
    </main>
  )
}
