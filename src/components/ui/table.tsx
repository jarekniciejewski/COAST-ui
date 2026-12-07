/**
 * Table: coded from the Figma components "Table header cell" (node 159:25490), "Table cell"
 * (node 159:25521), "Table header row" and "Table row" on the Figma page "table" (file "COAST").
 * Needs tokens.css (imported in index.css) for colors, shadows and font.
 *
 * These are the building blocks. For sorting, filtering, selection and pagination in one piece,
 * use DataTable (data-table.tsx), which is built from them.
 *
 * Figma property  →  prop
 *   Table header cell · Size  L | S                         → <TableHead size="lg" | "sm"> (56 / 36 px)
 *   Table header cell · Property 1  Default | Hover | Focus  → real states (80% / 90% opacity, ring underline)
 *   Table header cell · Sorting_table (arrow)               → sort + onSort
 *   Table header cell · checkbox                            → put a <Checkbox> in the TableHead
 *   Table cell · Property 1  Default | Hover | Selected      → row hover; <TableRow selected>
 *   Table cell · Show bold text                             → <TableCell emphasis>
 *   Table cell · Avatar, icon, checkbox, badge, link, Icon Button → children (Avatar, Badge, Button, IconButton …)
 *   Body "content could not be loaded" (cell)               → <TableCellError />
 */
import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { ArrowDown, ArrowUp, ListFilter, OctagonX } from "lucide-react"

import { cn } from "@/lib/utils"

type TableProps = React.ComponentProps<"table"> & {
  /** Classes for the scroll container around the table. Set a max height there for a sticky header. */
  containerClassName?: string
  containerRef?: React.Ref<HTMLDivElement>
  /** Styles for the scroll container, e.g. { maxHeight: 480 } for a sticky header. */
  containerStyle?: React.CSSProperties
}

function Table({ className, containerClassName, containerRef, containerStyle, ...props }: TableProps) {
  return (
    <div
      ref={containerRef}
      style={containerStyle}
      data-slot="table-container"
      className={cn("relative w-full overflow-auto rounded-(--radius-2) border border-border-muted bg-background", containerClassName)}
    >
      <table
        data-slot="table"
        className={cn("w-full border-separate border-spacing-0 font-sans text-sm leading-5 font-medium", className)}
        {...props}
      />
    </div>
  )
}

function TableHeader({ className, ...props }: React.ComponentProps<"thead">) {
  return <thead data-slot="table-header" className={className} {...props} />
}

function TableBody({ className, ...props }: React.ComponentProps<"tbody">) {
  return <tbody data-slot="table-body" className={cn("[&>tr:last-child>td]:border-b-0", className)} {...props} />
}

function TableRow({ selected, className, ...props }: React.ComponentProps<"tr"> & { selected?: boolean }) {
  return (
    <tr
      data-slot="table-row"
      data-state={selected ? "selected" : undefined}
      aria-selected={selected}
      className={cn(
        // Figma Table cell: Hover → muted, Selected → opacity/primary/10
        "[&>td]:transition-colors [&>td]:duration-100 hover:[&>td]:bg-muted data-[state=selected]:[&>td]:bg-(--opacity-primary-10)",
        className
      )}
      {...props}
    />
  )
}

const tableHeadVariants = cva(
  [
    // Figma: primary fill, padding 0/12, gap 10, SM/Bold white; min column width 110 px
    "sticky top-0 z-10 min-w-[110px] bg-primary px-3 text-left align-middle font-bold whitespace-nowrap text-primary-foreground",
    "transition-opacity duration-150",
    // Figma Property 1 = Hover (80%) and Focus (90% + ring underline + Shadow/Ring)
    "hover:opacity-80 focus-within:opacity-90",
    "focus-within:shadow-[inset_0_-1px_0_var(--ring),inset_0_0_0_3px_var(--ring-shadow)]",
  ].join(" "),
  {
    variants: {
      size: {
        lg: "h-14", // Figma Size = L: 56px
        sm: "h-9", // Figma Size = S: 36px
      },
    },
    defaultVariants: { size: "lg" },
  }
)

type SortDirection = "ascending" | "descending"

type TableHeadProps = React.ComponentProps<"th"> &
  VariantProps<typeof tableHeadVariants> & {
    /** Current sort of this column. Leave it out for a column that can't be sorted. */
    sort?: SortDirection | "none"
    /** Makes the label a sort button. */
    onSort?: () => void
    /** Right-hand slot, e.g. a <TableFilterButton>. */
    action?: React.ReactNode
  }

function TableHead({ size, sort, onSort, action, className, children, scope = "col", ...props }: TableHeadProps) {
  const labelRef = React.useRef<HTMLSpanElement>(null)
  const [truncated, setTruncated] = React.useState(false)
  const text = typeof children === "string" ? children : undefined

  // Long names are cut with "…"; the full name shows as a tooltip (title) only when cut.
  React.useLayoutEffect(() => {
    const el = labelRef.current
    if (!el || !text) return
    const check = () => setTruncated(el.scrollWidth > el.clientWidth)
    check()
    const ro = new ResizeObserver(check)
    ro.observe(el)
    return () => ro.disconnect()
  }, [text])

  const Arrow = sort === "descending" ? ArrowDown : ArrowUp
  const label = (
    <span ref={labelRef} className="max-w-[240px] min-w-0 truncate">
      {children}
    </span>
  )

  return (
    <th
      data-slot="table-head"
      scope={scope}
      aria-sort={sort}
      className={cn(tableHeadVariants({ size }), className)}
      {...props}
    >
      <div className="flex min-w-0 items-center gap-2.5">
        {onSort ? (
          <button
            type="button"
            onClick={onSort}
            title={truncated ? text : undefined}
            className="inline-flex min-w-0 cursor-pointer items-center gap-2.5 text-left font-bold outline-none"
          >
            {label}
            <Arrow aria-hidden="true" strokeWidth={1.5} className={cn("size-4 shrink-0", sort === "none" && "opacity-50")} />
          </button>
        ) : (
          <span className="inline-flex min-w-0" title={truncated ? text : undefined}>
            {label}
          </span>
        )}
        {action && <span className="ml-auto flex shrink-0 items-center">{action}</span>}
      </div>
    </th>
  )
}

type TableFilterButtonProps = Omit<React.ComponentProps<"button">, "aria-label"> & {
  /** The column name, used for the button's accessible name ("Filter Crews"). */
  column: string
  /** A filter is applied to this column: the button shows as pressed with a white dot. */
  active?: boolean
}

/** The filter trigger in a header cell (Figma: tertiary Icon Button on the header; active = white dot). */
function TableFilterButton({ column, active, className, ...props }: TableFilterButtonProps) {
  return (
    <button
      type="button"
      data-slot="table-filter-button"
      aria-label={`Filter ${column}${active ? ", filter on" : ""}`}
      className={cn(
        "relative inline-grid size-8 cursor-pointer place-items-center rounded-(--radius-2) border border-transparent text-primary-foreground outline-none",
        "transition-[opacity,background-color,border-color] duration-150 hover:border-white/60",
        "focus-visible:border-white focus-visible:ring-3 focus-visible:ring-ring-shadow",
        "aria-expanded:border-white aria-expanded:bg-accent",
        active && "border-white bg-accent",
        className
      )}
      {...props}
    >
      <ListFilter aria-hidden="true" strokeWidth={1.5} className="size-4" />
      {active && <span aria-hidden="true" className="absolute top-1 right-1 size-1.5 rounded-full bg-white" />}
    </button>
  )
}

const tableCellVariants = cva(
  // Figma: white, padding 8/12, gap 8, 56px, border-muted rule at the bottom, SM/Medium muted-foreground
  "h-14 border-b border-border-muted bg-background px-3 py-2 align-middle whitespace-nowrap text-muted-foreground",
  {
    variants: {
      // Figma "Show bold text" (unread): SM/Semi Bold
      emphasis: { true: "font-semibold text-field-foreground", false: "" },
    },
    defaultVariants: { emphasis: false },
  }
)

function TableCell({ emphasis, className, ...props }: React.ComponentProps<"td"> & VariantProps<typeof tableCellVariants>) {
  return <td data-slot="table-cell" className={cn(tableCellVariants({ emphasis }), className)} {...props} />
}

/** A cell whose content couldn't be loaded (Figma: "Alerts and errors – content could not be loaded (cell)"). */
function TableCellError({ children = "Content could not be loaded", className, ...props }: React.ComponentProps<"span">) {
  return (
    <span data-slot="table-cell-error" className={cn("inline-flex items-center gap-2 text-destructive", className)} {...props}>
      <OctagonX aria-hidden="true" strokeWidth={1.5} className="size-4 shrink-0" />
      {children}
    </span>
  )
}

/** Narrow first column for the row checkbox. */
function TableCheckboxCell({
  head,
  size,
  className,
  ...props
}: React.ComponentProps<"td"> & { head?: boolean; size?: "lg" | "sm" }) {
  const classes = cn("w-11 min-w-11 pr-0 pl-3.5", className)
  return head ? (
    <th data-slot="table-head" scope="col" className={cn(tableHeadVariants({ size }), classes)} {...(props as unknown as React.ComponentProps<"th">)} />
  ) : (
    <TableCell className={classes} {...props} />
  )
}

export {
  Table,
  TableBody,
  TableCell,
  TableCellError,
  TableCheckboxCell,
  TableFilterButton,
  TableHead,
  TableHeader,
  TableRow,
  tableCellVariants,
  tableHeadVariants,
}
export type { SortDirection, TableHeadProps, TableProps }
