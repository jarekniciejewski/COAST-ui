/**
 * DataTable: the full table from the Figma page "table" (file "COAST"): toolbar, header with sorting
 * and column filters, rows with selection, pagination, edit mode and the loading, error and empty states.
 * Built from the COAST Table parts, Pagination, Button, IconButton, Checkbox and Input.
 *
 * Figma section  →  prop
 *   Filters and toolbar: Clear all filters, Export, Edit, bulk actions  → onExport, editable, toolbar
 *   Column filters (local search, single/multi select), active = dot   → column.filter = "search" | "select"
 *   Smaller screens: extra buttons under "show more"                    → automatic below 720px of width
 *   Edit mode: column order, pin column, show/hide, Save/Cancel         → editable
 *   Table header: sorting (first column ascending by default)          → column.sortable, defaultSort
 *   Long column names: truncated, tooltip on hover                     → automatic
 *   Sticky header                                                      → maxHeight
 *   Table body: hover and selection                                    → selectable, selected, onSelectedChange
 *   Content could not be loaded (table) + retry                        → error, onRetry
 *   No matching results                                                → emptyText
 *   Progress indication (sorting, pagination)                          → loading
 *   Table footer: pagination, rows per page                            → pageSizeOptions, defaultPageSize, pagination
 *
 * It sorts, filters and pages the rows it's given. For server-side data, pass the current page's
 * rows, set `loading` while fetching, and listen to onSortChange / onFiltersChange / onPageChange.
 */
import * as React from "react"
import {
  ChevronLeft,
  ChevronRight,
  Download,
  EllipsisVertical,
  Eye,
  EyeOff,
  FilterX,
  LoaderCircle,
  OctagonX,
  Pin,
  RefreshCw,
  Search,
  SquareStack,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { IconButton } from "@/components/ui/icon-button"
import { Input } from "@/components/ui/input"
import { Pagination } from "@/components/ui/pagination"
import {
  Table,
  TableBody,
  TableCell,
  TableCheckboxCell,
  TableFilterButton,
  TableHead,
  TableHeader,
  TableRow,
  type SortDirection,
} from "@/components/ui/table"
import { cn } from "@/lib/utils"

const ICON = { "aria-hidden": true, strokeWidth: 1.5, className: "size-4" } as const

type DataTableColumn<T> = {
  id: string
  header: string
  /** The value used for sorting, filtering and (without `cell`) display. */
  value: (row: T) => string | number | Date
  /** Custom cell content (Badge, Button, Avatar …). */
  cell?: (row: T) => React.ReactNode
  /** Default true. */
  sortable?: boolean
  /** Column filter in the header: incremental search, or a list of values to tick. */
  filter?: "search" | "select"
  /** Choices for filter="select". Default: the distinct values in the rows. */
  filterOptions?: readonly string[]
  /** Bold text (Figma "Show bold text", e.g. unread). */
  emphasis?: (row: T) => boolean
  className?: string
}

type Filters = Record<string, string | string[]>
type Sort = { column: string; direction: SortDirection }

type DataTableProps<T> = {
  columns: readonly DataTableColumn<T>[]
  rows: readonly T[]
  getRowId: (row: T) => string
  /** Accessible name of the table, e.g. "Crews". */
  caption: string
  selectable?: boolean
  selected?: readonly string[]
  defaultSelected?: readonly string[]
  onSelectedChange?: (ids: string[]) => void
  /** Default: the first sortable column, ascending. */
  defaultSort?: Sort
  onSortChange?: (sort: Sort) => void
  onFiltersChange?: (filters: Filters) => void
  onPageChange?: (page: number, pageSize: number) => void
  pageSizeOptions?: readonly number[]
  defaultPageSize?: number
  /** Where the pagination shows. "both" also puts it in the toolbar, for long tables. */
  pagination?: "bottom" | "both" | "none"
  paginationSize?: "sm" | "lg"
  /** Figma Table header cell Size: L (56px) or S (36px). */
  headerSize?: "lg" | "sm"
  /** Height limit of the scroll area; the header stays in view (sticky). */
  maxHeight?: number | string
  loading?: boolean
  /** Show the "could not be loaded" state. Pass text to replace the default message. */
  error?: boolean | React.ReactNode
  onRetry?: () => void
  emptyText?: React.ReactNode
  onExport?: () => void
  /** Shows "Edit table": reorder, show/hide and pin columns. */
  editable?: boolean
  /** Extra toolbar actions, e.g. bulk actions for the selected rows. */
  toolbar?: React.ReactNode
  className?: string
}

function useControllable<V>(value: V | undefined, initial: V, onChange?: (v: V) => void) {
  const [inner, setInner] = React.useState(initial)
  const current = value !== undefined ? value : inner
  const set = (v: V) => {
    if (value === undefined) setInner(v)
    onChange?.(v)
  }
  return [current, set] as const
}

const compare = (a: string | number | Date, b: string | number | Date) => {
  const x = a instanceof Date ? a.getTime() : a
  const y = b instanceof Date ? b.getTime() : b
  if (typeof x === "number" && typeof y === "number") return x - y
  return String(x).localeCompare(String(y), undefined, { numeric: true, sensitivity: "base" })
}

const display = (v: string | number | Date) =>
  v instanceof Date ? v.toLocaleDateString(undefined, { day: "2-digit", month: "short", year: "numeric" }) : String(v)

function DataTable<T>({
  columns,
  rows,
  getRowId,
  caption,
  selectable = false,
  selected: selectedProp,
  defaultSelected = [],
  onSelectedChange,
  defaultSort,
  onSortChange,
  onFiltersChange,
  onPageChange,
  pageSizeOptions = [10, 20, 50],
  defaultPageSize = pageSizeOptions[0] ?? 10,
  pagination = "bottom",
  paginationSize = "sm",
  headerSize = "lg",
  maxHeight,
  loading = false,
  error = false,
  onRetry,
  emptyText = "No matching results to display",
  onExport,
  editable = false,
  toolbar,
  className,
}: DataTableProps<T>) {
  const firstSortable = columns.find((c) => c.sortable !== false)
  const [sort, setSortState] = React.useState<Sort | undefined>(
    defaultSort ?? (firstSortable ? { column: firstSortable.id, direction: "ascending" } : undefined)
  )
  const [filters, setFiltersState] = React.useState<Filters>({})
  const [page, setPage] = React.useState(1)
  const [pageSize, setPageSize] = React.useState(defaultPageSize)
  const [selected, setSelected] = useControllable<readonly string[]>(selectedProp, defaultSelected, (v) =>
    onSelectedChange?.([...v])
  )

  // Column layout (edit mode)
  const [order, setOrder] = React.useState(() => columns.map((c) => c.id))
  const [hidden, setHidden] = React.useState<ReadonlySet<string>>(new Set())
  const [pinned, setPinned] = React.useState(false)
  const [draft, setDraft] = React.useState<{ order: string[]; hidden: Set<string>; pinned: boolean } | null>(null)

  const [openFilter, setOpenFilter] = React.useState<{ id: string; left: number; top: number } | null>(null)
  const [moreOpen, setMoreOpen] = React.useState(false)
  const rootRef = React.useRef<HTMLDivElement>(null)
  const scrollRef = React.useRef<HTMLDivElement>(null)
  const editRef = React.useRef<HTMLDivElement>(null)
  const editButtonRef = React.useRef<HTMLButtonElement>(null)

  // Keep the order in sync if columns are added or removed
  React.useEffect(() => {
    setOrder((o) => {
      const next = [...o.filter((id) => columns.some((c) => c.id === id)), ...columns.map((c) => c.id).filter((id) => !o.includes(id))]
      return next.length === o.length && next.every((id, i) => id === o[i]) ? o : next
    })
  }, [columns])

  const byId = (id: string) => columns.find((c) => c.id === id)
  const visible = order.map(byId).filter((c): c is DataTableColumn<T> => !!c && !hidden.has(c.id))

  const setSort = (s: Sort) => {
    setSortState(s)
    onSortChange?.(s)
  }
  const setFilters = (f: Filters) => {
    setFiltersState(f)
    setPage(1)
    onFiltersChange?.(f)
  }
  const goTo = (p: number, size = pageSize) => {
    setPage(p)
    onPageChange?.(p, size)
  }

  const filtered = React.useMemo(() => {
    const out = rows.filter((row) =>
      Object.entries(filters).every(([id, f]) => {
        const col = byId(id)
        if (!col) return true
        const v = display(col.value(row))
        if (Array.isArray(f)) return f.length === 0 || f.includes(v)
        return v.toLowerCase().includes(f.toLowerCase())
      })
    )
    const col = sort && byId(sort.column)
    if (col && sort) {
      const dir = sort.direction === "ascending" ? 1 : -1
      out.sort((a, b) => compare(col.value(a), col.value(b)) * dir)
    }
    return out
  }, [rows, filters, sort, columns])

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize))
  const currentPage = Math.min(page, pageCount)
  const pageRows = pagination === "none" ? filtered : filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize)
  const pageIds = pageRows.map(getRowId)
  const selectedSet = new Set(selected)
  const pageSelected = pageIds.filter((id) => selectedSet.has(id)).length
  const activeFilters = Object.entries(filters).filter(([, f]) => (Array.isArray(f) ? f.length > 0 : f !== "")).length

  const toggleRow = (id: string, on: boolean) =>
    setSelected(on ? [...selected.filter((x) => x !== id), id] : selected.filter((x) => x !== id))
  const togglePage = (on: boolean) =>
    setSelected(on ? [...new Set([...selected, ...pageIds])] : selected.filter((id) => !pageIds.includes(id)))

  // Filter popover: placed under its header button, outside the scroll area so it isn't cut off
  const openFilterFor = (id: string, button: HTMLElement) => {
    if (openFilter?.id === id) return setOpenFilter(null)
    const r = button.getBoundingClientRect()
    const root = rootRef.current!.getBoundingClientRect()
    const width = 256
    setOpenFilter({ id, left: Math.max(0, Math.min(r.right - root.left - width, root.width - width)), top: r.bottom - root.top + 6 })
  }
  const closeFilter = (focusButton: boolean) => {
    const id = openFilter?.id
    setOpenFilter(null)
    if (focusButton && id) rootRef.current?.querySelector<HTMLElement>(`[data-filter-for="${CSS.escape(id)}"]`)?.focus()
  }

  React.useEffect(() => {
    if (!openFilter && !moreOpen) return
    const onPointer = (e: PointerEvent) => {
      const t = e.target as Element
      if (openFilter && !t.closest("[data-slot=table-filter-popover],[data-slot=table-filter-button]")) setOpenFilter(null)
      if (moreOpen && !t.closest("[data-slot=table-more]")) setMoreOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return
      if (openFilter) closeFilter(true)
      if (moreOpen) setMoreOpen(false)
    }
    const onScroll = () => setOpenFilter(null)
    const scroller = scrollRef.current
    document.addEventListener("pointerdown", onPointer)
    document.addEventListener("keydown", onKey)
    scroller?.addEventListener("scroll", onScroll)
    return () => {
      document.removeEventListener("pointerdown", onPointer)
      document.removeEventListener("keydown", onKey)
      scroller?.removeEventListener("scroll", onScroll)
    }
  }, [openFilter, moreOpen])

  const startEdit = () => {
    setMoreOpen(false)
    setDraft({ order: [...order], hidden: new Set(hidden), pinned })
    requestAnimationFrame(() => editRef.current?.querySelector<HTMLElement>("button")?.focus())
  }
  const endEdit = (save: boolean) => {
    if (save && draft) {
      setOrder(draft.order)
      setHidden(draft.hidden)
      setPinned(draft.pinned)
    }
    setDraft(null)
    requestAnimationFrame(() => editButtonRef.current?.focus())
  }

  const showPagination = pagination !== "none" && !error
  const pager = (
    <Pagination
      size={paginationSize}
      page={currentPage}
      pageCount={pageCount}
      onPageChange={(p) => goTo(p)}
      pageSize={pageSize}
      pageSizeOptions={pageSizeOptions}
      onPageSizeChange={(s) => {
        setPageSize(s)
        goTo(1, s)
      }}
    />
  )
  const colSpan = visible.length + (selectable ? 1 : 0)
  const filterCol = openFilter ? byId(openFilter.id) : undefined
  const pinFirst = (i: number) =>
    pinned && i === 0 ? cn("sticky z-[11] shadow-[6px_0_6px_-6px_rgb(0_26_51/0.3)]", selectable ? "left-11" : "left-0") : undefined

  return (
    <div ref={rootRef} data-slot="data-table" className={cn("@container relative flex flex-col gap-3", className)}>
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1">
          <Button variant="tertiary" leftIcon={<FilterX {...ICON} />} disabled={!activeFilters} onClick={() => setFilters({})}>
            Clear all filters
          </Button>
          {onExport && (
            <Button variant="tertiary" leftIcon={<Download {...ICON} />} onClick={onExport} className="@max-[719px]:hidden">
              Export table
            </Button>
          )}
          {editable && (
            <Button
              ref={editButtonRef}
              variant="tertiary"
              leftIcon={<SquareStack {...ICON} />}
              aria-pressed={!!draft}
              onClick={() => (draft ? endEdit(false) : startEdit())}
              className="@max-[719px]:hidden"
            >
              Edit table
            </Button>
          )}
          {(onExport || editable) && (
            <span data-slot="table-more" className="relative hidden @max-[719px]:inline-flex">
              <IconButton variant="tertiary" aria-label="More actions" aria-haspopup="menu" aria-expanded={moreOpen} onClick={() => setMoreOpen((o) => !o)}>
                <EllipsisVertical {...ICON} />
              </IconButton>
              {moreOpen && (
                <span
                  role="menu"
                  className="absolute top-9 left-0 z-30 flex min-w-44 flex-col rounded-(--radius-2) border border-input bg-popover p-1 shadow-(--dropdown-shadow)"
                >
                  {onExport && (
                    <MenuButton onClick={() => (setMoreOpen(false), onExport())}>
                      <Download {...ICON} /> Export table
                    </MenuButton>
                  )}
                  {editable && (
                    <MenuButton onClick={startEdit}>
                      <SquareStack {...ICON} /> Edit table
                    </MenuButton>
                  )}
                </span>
              )}
            </span>
          )}
          {toolbar}
          {selectable && selected.length > 0 && (
            <span className="ml-1.5 text-sm font-medium text-muted-foreground">{selected.length} selected</span>
          )}
        </div>
        {pagination === "both" && showPagination && pager}
      </div>

      {/* Edit mode */}
      {draft && (
        <div ref={editRef} role="region" aria-label="Edit table" className="rounded-(--radius-2) border border-border-muted bg-muted px-3.5 py-3 text-sm">
          <p className="font-semibold text-field-foreground">Edit table</p>
          <p className="mb-2.5 text-[13px] text-muted-foreground">Change the column order, show or hide columns, and pin the first column.</p>
          <ul className="flex flex-wrap gap-1.5">
            {draft.order.map((id, i) => {
              const col = byId(id)
              if (!col) return null
              const off = draft.hidden.has(id)
              const move = (d: -1 | 1) => {
                const o = [...draft.order]
                ;[o[i], o[i + d]] = [o[i + d], o[i]]
                setDraft({ ...draft, order: o })
              }
              return (
                <li key={id} className="flex items-center gap-0.5 rounded-(--radius-2) border border-border-muted bg-background py-0.5 pr-0.5 pl-2">
                  <span className={cn("max-w-44 truncate px-1 font-medium", off ? "text-muted-foreground line-through" : "text-field-foreground")}>
                    {col.header}
                  </span>
                  <IconButton variant="tertiary" aria-label={`Move ${col.header} left`} disabled={i === 0} onClick={() => move(-1)}>
                    <ChevronLeft {...ICON} />
                  </IconButton>
                  <IconButton variant="tertiary" aria-label={`Move ${col.header} right`} disabled={i === draft.order.length - 1} onClick={() => move(1)}>
                    <ChevronRight {...ICON} />
                  </IconButton>
                  <IconButton
                    variant="tertiary"
                    aria-label={`${off ? "Show" : "Hide"} ${col.header}`}
                    aria-pressed={!off}
                    onClick={() => {
                      const h = new Set(draft.hidden)
                      if (off) h.delete(id)
                      else if (h.size < draft.order.length - 1) h.add(id)
                      setDraft({ ...draft, hidden: h })
                    }}
                  >
                    {off ? <EyeOff {...ICON} /> : <Eye {...ICON} />}
                  </IconButton>
                </li>
              )
            })}
          </ul>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <Checkbox
              checked={draft.pinned}
              onChange={(e) => setDraft({ ...draft, pinned: e.target.checked })}
              label={
                <span className="inline-flex items-center gap-1.5">
                  <Pin {...ICON} /> Pin the first column
                </span>
              }
            />
            <span className="flex gap-2">
              <Button variant="secondary" onClick={() => endEdit(false)}>
                Cancel
              </Button>
              <Button variant="primary" onClick={() => endEdit(true)}>
                Save changes
              </Button>
            </span>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="relative">
        <Table
          aria-label={caption}
          aria-busy={loading || undefined}
          containerRef={scrollRef}
          containerStyle={maxHeight !== undefined ? { maxHeight } : undefined}
          style={{ minWidth: 110 * visible.length + (selectable ? 44 : 0) }}
        >
          <TableHeader>
            <tr>
              {selectable && (
                <TableCheckboxCell head size={headerSize} className="left-0 z-[12]">
                  <Checkbox
                    aria-label="Select all rows on this page"
                    checked={pageIds.length > 0 && pageSelected === pageIds.length}
                    indeterminate={pageSelected > 0 && pageSelected < pageIds.length}
                    onChange={(e) => togglePage(e.target.checked)}
                    className="bg-background"
                  />
                </TableCheckboxCell>
              )}
              {visible.map((col, i) => {
                const f = filters[col.id]
                const active = Array.isArray(f) ? f.length > 0 : !!f
                const sortable = col.sortable !== false
                return (
                  <TableHead
                    key={col.id}
                    size={headerSize}
                    className={cn(pinFirst(i), pinned && i === 0 && "z-[12]")}
                    sort={sortable ? (sort?.column === col.id ? sort.direction : "none") : undefined}
                    onSort={
                      sortable
                        ? () =>
                            setSort({
                              column: col.id,
                              direction: sort?.column === col.id && sort.direction === "ascending" ? "descending" : "ascending",
                            })
                        : undefined
                    }
                    action={
                      col.filter && (
                        <TableFilterButton
                          column={col.header}
                          active={active}
                          data-filter-for={col.id}
                          aria-haspopup="dialog"
                          aria-expanded={openFilter?.id === col.id}
                          onClick={(e) => openFilterFor(col.id, e.currentTarget)}
                        />
                      )
                    }
                  >
                    {col.header}
                  </TableHead>
                )
              })}
            </tr>
          </TableHeader>
          <TableBody>
            {error ? (
              <tr>
                <td colSpan={colSpan}>
                  <TableMessage
                    tone="error"
                    title={error === true ? "Table content could not be loaded" : error}
                    text="Sorry for the disruption."
                    action={
                      onRetry && (
                        <Button variant="primary" tone="destructive" leftIcon={<RefreshCw {...ICON} />} onClick={onRetry}>
                          Please retry
                        </Button>
                      )
                    }
                  />
                </td>
              </tr>
            ) : pageRows.length === 0 && !loading ? (
              <tr>
                <td colSpan={colSpan}>
                  <TableMessage
                    title={emptyText}
                    text={activeFilters ? "Try other filters." : undefined}
                    action={
                      activeFilters > 0 && (
                        <Button variant="secondary" onClick={() => setFilters({})}>
                          Clear all filters
                        </Button>
                      )
                    }
                  />
                </td>
              </tr>
            ) : (
              pageRows.map((row) => {
                const id = getRowId(row)
                const on = selectedSet.has(id)
                return (
                  <TableRow key={id} selected={selectable ? on : undefined}>
                    {selectable && (
                      <TableCheckboxCell className="sticky left-0 z-[1]">
                        <Checkbox aria-label={`Select ${display(visible[0]?.value(row) ?? id)}`} checked={on} onChange={(e) => toggleRow(id, e.target.checked)} />
                      </TableCheckboxCell>
                    )}
                    {visible.map((col, i) => (
                      <TableCell key={col.id} emphasis={col.emphasis?.(row) ?? false} className={cn(pinFirst(i), col.className)}>
                        {col.cell ? col.cell(row) : display(col.value(row))}
                      </TableCell>
                    ))}
                  </TableRow>
                )
              })
            )}
          </TableBody>
        </Table>
        {loading && (
          <div
            aria-hidden="true"
            className={cn(
              "absolute inset-x-px bottom-px z-20 grid min-h-24 place-items-center bg-background/70",
              headerSize === "sm" ? "top-[37px]" : "top-[57px]"
            )}
          >
            <LoaderCircle strokeWidth={1.5} className="size-7 animate-spin text-primary motion-reduce:animate-[spin_2.4s_linear_infinite]" />
          </div>
        )}
      </div>

      {pagination !== "none" && showPagination && <div className="flex justify-end">{pager}</div>}
      <p aria-live="polite" className="sr-only">
        {loading ? "Loading" : `${filtered.length} ${filtered.length === 1 ? "row" : "rows"}`}
      </p>

      {/* Column filter popover */}
      {openFilter && filterCol && (
        <FilterPopover
          key={filterCol.id}
          column={filterCol}
          rows={rows}
          value={filters[filterCol.id]}
          onChange={(v) => setFilters({ ...filters, [filterCol.id]: v })}
          onClose={() => closeFilter(true)}
          style={{ left: openFilter.left, top: openFilter.top }}
        />
      )}
    </div>
  )
}

function MenuButton(props: React.ComponentProps<"button">) {
  return (
    <button
      type="button"
      role="menuitem"
      className="flex w-full cursor-pointer items-center gap-2 rounded-(--radius-2) px-2.5 py-2 text-left text-sm text-popover-foreground outline-none hover:bg-muted focus-visible:bg-muted"
      {...props}
    />
  )
}

function FilterPopover<T>({
  column,
  rows,
  value,
  onChange,
  onClose,
  style,
}: {
  column: DataTableColumn<T>
  rows: readonly T[]
  value: string | string[] | undefined
  onChange: (v: string | string[]) => void
  onClose: () => void
  style: React.CSSProperties
}) {
  const ref = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => {
    ref.current?.querySelector<HTMLElement>("input")?.focus()
  }, [])

  const options = React.useMemo(
    () => column.filterOptions ?? [...new Set(rows.map((r) => display(column.value(r))))].sort((a, b) => compare(a, b)),
    [column, rows]
  )
  const picked = Array.isArray(value) ? value : []

  return (
    <div
      ref={ref}
      role="dialog"
      aria-label={`Filter ${column.header}`}
      data-slot="table-filter-popover"
      style={style}
      className="absolute z-40 w-64 rounded-(--radius-2) border border-input bg-popover p-2 text-sm text-popover-foreground shadow-(--dropdown-shadow)"
    >
      {column.filter === "search" ? (
        <>
          <p className="mx-1 mt-0.5 mb-2 text-xs font-medium text-muted-foreground">Search by {column.header.toLowerCase()}</p>
          <Input
            leftIcon={<Search {...ICON} />}
            placeholder="Type here"
            aria-label={`Search ${column.header}`}
            value={typeof value === "string" ? value : ""}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && onClose()}
          />
        </>
      ) : (
        <>
          <p className="mx-1 mt-0.5 mb-1 text-xs font-medium text-muted-foreground">Show {column.header.toLowerCase()}</p>
          <ul className="max-h-52 overflow-auto">
            {options.map((o) => (
              <li key={o} className="rounded-(--radius-2) px-1.5 py-1.5 hover:bg-muted">
                <Checkbox
                  label={o}
                  checked={picked.includes(o)}
                  onChange={(e) => onChange(e.target.checked ? [...picked, o] : picked.filter((x) => x !== o))}
                />
              </li>
            ))}
          </ul>
        </>
      )}
      <div className="mt-2 flex justify-between gap-2 border-t border-border-muted pt-2">
        <Button variant="tertiary" onClick={() => onChange(column.filter === "search" ? "" : [])}>
          {column.filter === "search" ? "Clear" : "Clear selection"}
        </Button>
        <Button variant="primary" onClick={onClose}>
          Done
        </Button>
      </div>
    </div>
  )
}

/** Full-width message in the table body: error (with retry) or no results. */
function TableMessage({
  tone = "empty",
  title,
  text,
  action,
}: {
  tone?: "empty" | "error"
  title: React.ReactNode
  text?: React.ReactNode
  action?: React.ReactNode
}) {
  const Icon = tone === "error" ? OctagonX : Search
  return (
    <div role={tone === "error" ? "alert" : undefined} className="grid place-items-center gap-2.5 px-4 py-14 text-center text-sm font-medium text-muted-foreground">
      <Icon aria-hidden="true" strokeWidth={1.5} className={cn("size-10", tone === "error" ? "text-destructive" : "text-primary")} />
      <div>
        <p className="font-semibold text-field-foreground">{title}</p>
        {text && <p>{text}</p>}
      </div>
      {action}
    </div>
  )
}

export { DataTable, TableMessage }
export type { DataTableColumn, DataTableProps }
