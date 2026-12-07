import { useMemo, useState } from "react"
import { CalendarDays, Trash2, UserRoundCog } from "lucide-react"

import { Avatar } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { DataTable, type DataTableColumn } from "@/components/ui/data-table"
import { IconButton } from "@/components/ui/icon-button"
import { Pagination } from "@/components/ui/pagination"
import {
  Table,
  TableBody,
  TableCell,
  TableCellError,
  TableCheckboxCell,
  TableFilterButton,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Choice, CodeSnippet, ComponentSection, MappingTable, SubSection } from "./shared"

// Sample data
type Crew = {
  id: string
  crew: string
  operation: string
  captain: string
  deckhand: string
  status: string
  renewal: Date
  unread: boolean
}

const SHIPS = ["Mars", "Thor", "Njal", "Ingrid", "Freja", "Odin", "Hermod", "Sif", "Balder", "Vali", "Embla", "Skadi", "Tyr", "Ran", "Idun", "Bragi", "Heimdal", "Frigg", "Loki", "Magni", "Modi", "Sol", "Mani", "Ull", "Vidar", "Nanna", "Eir", "Saga"]
const PORTS = ["Rotterdam", "Antwerp", "Gothenburg", "Felixstowe", "Townsville", "Melbourne"]
const CAPTAINS = ["Jonathan Miller", "Charlotte Hall", "Lars Jensen", "Mia Ortega", "Tom Hale", "Nina Berg", "Omar Diaz", "Freya Lund"]
const DECKHANDS = ["James Walker", "Sofia Reyes", "Ahmed Khan", "Ella Novak", "Lucas Brandt", "Ines Duarte", "Kai Tanaka", "Ruth Owens"]
const STATUS = {
  "On duty": "primary",
  "Off watch": "canceled",
  "Certificate due": "warning",
  "Short-handed": "destructive",
  Ready: "success",
} as const
type Status = keyof typeof STATUS
const STATUS_NAMES = Object.keys(STATUS) as Status[]

const CREWS: Crew[] = SHIPS.map((ship, i) => ({
  id: `crew-${i}`,
  crew: `Svitzer ${ship}`,
  operation: PORTS[(i * 5 + 2) % PORTS.length],
  captain: CAPTAINS[(i * 3) % CAPTAINS.length],
  deckhand: DECKHANDS[(i * 7 + 1) % DECKHANDS.length],
  status: STATUS_NAMES[(i * 2 + (i % 3)) % STATUS_NAMES.length],
  renewal: new Date(2027, (i * 5) % 12, 1 + ((i * 7) % 27)),
  unread: i % 6 === 1,
}))

const HEADER_SIZES = ["lg", "sm"] as const
const PAGINATION_SIZES = ["sm", "lg"] as const
const STATES = ["data", "loading", "error"] as const

const CODE = `const columns: DataTableColumn<Crew>[] = [
  { id: "crew", header: "Crews", value: (r) => r.crew, filter: "search", emphasis: (r) => r.unread },
  { id: "operation", header: "Operations", value: (r) => r.operation, filter: "select" },
  { id: "status", header: "Status", value: (r) => r.status, filter: "select",
    cell: (r) => <Badge variant={STATUS[r.status]}>{r.status}</Badge> },
]

<DataTable
  caption="Crews"
  columns={columns}
  rows={crews}
  getRowId={(r) => r.id}
  selectable
  editable
  onExport={exportCsv}
  toolbar={<Button variant="tertiary" leftIcon={<UserRoundCog />}>Assign crew</Button>}
  maxHeight={480}
/>`

const MAPPING = [
  ["Table header cell · Size = L / S", '<TableHead size="lg" | "sm"> · DataTable headerSize'],
  ["Table header cell · Property 1 = Default / Hover / Focus", "Real states: 80% and 90% opacity, ring underline on focus"],
  ["Table header cell · Sorting_table (arrow)", "sort + onSort · column.sortable"],
  ["Table header cell · checkbox", "<TableCheckboxCell head><Checkbox /></TableCheckboxCell> · selectable"],
  ["Filter icon button (active = white dot)", "<TableFilterButton active /> · column.filter"],
  ["Table cell · Property 1 = Default / Hover / Selected", "Row hover · <TableRow selected>"],
  ["Table cell · Show bold text", "<TableCell emphasis> · column.emphasis"],
  ["Table cell · Avatar, icon, checkbox, badge, link text, Icon Button", "children / column.cell"],
  ["Content could not be loaded (cell / table)", "<TableCellError /> · DataTable error + onRetry"],
  ["No matching results", "DataTable emptyText"],
  ["Pagination test · size = sm / lg", '<Pagination size="sm" | "lg"> · DataTable paginationSize'],
  ["Edit mode: order, pin, show/hide, Save/Cancel", "DataTable editable"],
] as const

function DataTableDemo() {
  const [crews, setCrews] = useState(CREWS)
  const [selected, setSelected] = useState<string[]>([])
  const [headerSize, setHeaderSize] = useState<(typeof HEADER_SIZES)[number]>("lg")
  const [paginationSize, setPaginationSize] = useState<(typeof PAGINATION_SIZES)[number]>("sm")
  const [state, setState] = useState<(typeof STATES)[number]>("data")
  const [message, setMessage] = useState("")

  const columns = useMemo<DataTableColumn<Crew>[]>(
    () => [
      { id: "crew", header: "Crews", value: (r) => r.crew, filter: "search", emphasis: (r) => r.unread },
      { id: "operation", header: "Operations", value: (r) => r.operation, filter: "select", filterOptions: PORTS },
      {
        id: "captain",
        header: "Captain",
        value: (r) => r.captain,
        filter: "search",
        cell: (r) => (
          <Button variant="tertiary" onClick={() => setMessage(`Open ${r.captain} (sample)`)}>
            {r.captain}
          </Button>
        ),
      },
      {
        id: "deckhand",
        header: "Deckhand",
        value: (r) => r.deckhand,
        cell: (r) => (r.id === "crew-4" ? <TableCellError /> : r.deckhand),
      },
      {
        id: "status",
        header: "Status",
        value: (r) => r.status,
        filter: "select",
        filterOptions: STATUS_NAMES,
        cell: (r) => (
          <Badge size="sm" variant={STATUS[r.status as Status]}>
            {r.status}
          </Badge>
        ),
      },
      { id: "renewal", header: "Next certificate renewal date for the whole crew", value: (r) => r.renewal },
      {
        id: "actions",
        header: "Actions",
        value: () => "",
        sortable: false,
        cell: (r) => (
          <IconButton
            variant="tertiary"
            aria-label={`Remove ${r.crew}`}
            onClick={() => {
              setCrews((c) => c.filter((x) => x.id !== r.id))
              setSelected((s) => s.filter((x) => x !== r.id))
              setMessage(`${r.crew} removed`)
            }}
          >
            <Trash2 aria-hidden="true" strokeWidth={1.5} className="size-4" />
          </IconButton>
        ),
      },
    ],
    []
  )

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-5 rounded-xl border border-zinc-200 p-5 sm:grid-cols-3">
        <Choice label="Header size" options={HEADER_SIZES} value={headerSize} onChange={setHeaderSize} />
        <Choice label="Pagination size" options={PAGINATION_SIZES} value={paginationSize} onChange={setPaginationSize} />
        <Choice label="State" options={STATES} value={state} onChange={setState} />
      </div>
      <div className="rounded-xl border border-zinc-200 p-5">
        <DataTable
          caption="Crews"
          columns={columns}
          rows={crews}
          getRowId={(r) => r.id}
          selectable
          selected={selected}
          onSelectedChange={setSelected}
          editable
          onExport={() => setMessage("Export started (sample)")}
          toolbar={
            <Button
              variant="tertiary"
              leftIcon={<UserRoundCog aria-hidden="true" strokeWidth={1.5} className="size-4" />}
              disabled={selected.length === 0}
              onClick={() => setMessage(`Assign crew to ${selected.length} rows (sample)`)}
            >
              Assign crew
            </Button>
          }
          pagination="both"
          paginationSize={paginationSize}
          headerSize={headerSize}
          maxHeight={480}
          loading={state === "loading"}
          error={state === "error"}
          onRetry={() => setState("data")}
        />
        <p aria-live="polite" className="mt-3 min-h-5 text-sm text-zinc-500">
          {message}
        </p>
      </div>
      <div className="overflow-hidden rounded-xl border border-zinc-200">
        <CodeSnippet code={CODE} />
      </div>
    </div>
  )
}

function PartsDemo() {
  const [page, setPage] = useState(2)
  const [pageSize, setPageSize] = useState(10)
  const [picked, setPicked] = useState(true)

  return (
    <div className="flex flex-col gap-6">
      <div className="overflow-x-auto rounded-xl border border-zinc-200 p-5">
        <p className="mb-3 text-sm font-semibold">Header cells: Size L and S</p>
        <div className="flex flex-col gap-3">
          {HEADER_SIZES.map((size) => (
            <Table key={size} containerClassName="border-0" className="min-w-[560px]">
              <TableHeader>
                <tr>
                  <TableCheckboxCell head size={size}>
                    <Checkbox aria-label="Select all (sample)" className="bg-background" />
                  </TableCheckboxCell>
                  <TableHead size={size} sort="ascending" onSort={() => {}}>
                    Crews
                  </TableHead>
                  <TableHead size={size} sort="none" onSort={() => {}} action={<TableFilterButton column="Operations" active />}>
                    Operations
                  </TableHead>
                  <TableHead size={size}>A very long column name that gets cut off</TableHead>
                </tr>
              </TableHeader>
            </Table>
          ))}
        </div>
        <p className="mt-3 text-xs text-zinc-500">Hover a header for the Hover state (80%); Tab to a sort button for Focus (90% with the ring underline).</p>
      </div>

      <div className="overflow-x-auto rounded-xl border border-zinc-200 p-5">
        <p className="mb-3 text-sm font-semibold">Cells: Default, Selected and the content types</p>
        <Table containerClassName="border-0" className="min-w-[640px]">
          <TableBody>
            <TableRow>
              <TableCell>Text (SM/Medium)</TableCell>
              <TableCell emphasis>Bold text (unread)</TableCell>
              <TableCell>
                <span className="inline-flex items-center gap-2">
                  <Avatar initials="JM" alt="Johnathan Miller" className="size-9" /> Johnathan Miller
                </span>
              </TableCell>
              <TableCell>
                <span className="inline-flex items-center gap-2">
                  <CalendarDays aria-hidden="true" strokeWidth={1.5} className="size-4" /> With icon
                </span>
              </TableCell>
            </TableRow>
            <TableRow selected={picked}>
              <TableCheckboxCell>
                <Checkbox aria-label="Select row (sample)" checked={picked} onChange={(e) => setPicked(e.target.checked)} />
              </TableCheckboxCell>
              <TableCell>
                <Badge size="sm">Badge</Badge>
              </TableCell>
              <TableCell>
                <Button variant="tertiary">Johnathan Miller</Button>
              </TableCell>
              <TableCell>
                <TableCellError />
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
        <p className="mt-3 text-xs text-zinc-500">Hover a row for the Hover state; tick the checkbox to toggle Selected.</p>
      </div>

      <div className="flex flex-col gap-4 overflow-x-auto rounded-xl border border-zinc-200 p-5">
        <p className="text-sm font-semibold">Pagination: sm and lg</p>
        {PAGINATION_SIZES.map((size) => (
          <Pagination
            key={size}
            size={size}
            page={page}
            pageCount={Math.ceil(40 / pageSize)}
            onPageChange={setPage}
            pageSize={pageSize}
            pageSizeOptions={[10, 20]}
            onPageSizeChange={(s) => (setPageSize(s), setPage(1))}
            aria-label={`Pagination ${size} (sample)`}
          />
        ))}
      </div>
    </div>
  )
}

export function TableShowcase() {
  return (
    <ComponentSection
      id="table"
      index="11"
      title="Table"
      description="The data table from the Figma page “table”: a toolbar, a navy header with sorting and column filters, rows you can select, pagination, an edit mode, and the loading, error and empty states. Use DataTable for all of it, or the Table parts on their own."
      stats={[
        [6, "header cell variants"],
        [3, "cell states"],
        [2, "pagination sizes"],
        [3, "table states"],
      ]}
    >
      <SubSection
        id="table-try"
        title="Try it"
        note="Sort a column, filter from the header icons, select rows, change pages, or open Edit table to hide, reorder and pin columns. Sample crews, ports and people."
      >
        <DataTableDemo />
      </SubSection>
      <SubSection id="table-parts" title="Parts" note="Table header cell, Table cell and Pagination on their own.">
        <PartsDemo />
      </SubSection>
      <SubSection id="table-mapping" title="From Figma to code">
        <MappingTable rows={MAPPING} />
      </SubSection>
    </ComponentSection>
  )
}
