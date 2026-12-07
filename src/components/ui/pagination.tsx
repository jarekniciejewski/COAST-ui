/**
 * Pagination: coded from the Figma component "Pagination test" (Figma file "COAST", node 159:25459).
 * Built from the COAST Button. Needs tokens.css (imported in index.css).
 *
 * Figma property  →  prop
 *   size  sm | lg                         → size (32 / 40 px; gap 12 / 24)
 *   "Rows per page" + select              → pageSize, pageSizeOptions, onPageSizeChange (leave out to hide)
 *   "Page 1 of 4"                         → from page and pageCount
 *   Previous / 1 2 3 4 / Next (Buttons)   → page, pageCount, onPageChange; the current page is the active Button
 *
 * Long ranges collapse to 1 … 4 5 6 … 20. Keyboard: Tab between the controls.
 */
import * as React from "react"
import { ChevronLeft, ChevronRight, ChevronsUpDown } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

type PaginationProps = Omit<React.ComponentProps<"nav">, "onChange"> & {
  /** Current page, starting at 1. */
  page: number
  pageCount: number
  onPageChange: (page: number) => void
  pageSize?: number
  pageSizeOptions?: readonly number[]
  onPageSizeChange?: (size: number) => void
  size?: "sm" | "lg"
  /** Label before the select. */
  pageSizeLabel?: string
}

/** Page numbers to show: all when 7 or fewer, otherwise first, last and the neighbours of the current page. */
function pageList(page: number, count: number): (number | "…")[] {
  if (count <= 7) return Array.from({ length: count }, (_, i) => i + 1)
  const out: (number | "…")[] = []
  for (let i = 1; i <= count; i++) {
    if (i === 1 || i === count || Math.abs(i - page) <= 1) out.push(i)
    else if (out[out.length - 1] !== "…") out.push("…")
  }
  return out
}

function Pagination({
  page,
  pageCount,
  onPageChange,
  pageSize,
  pageSizeOptions = [10, 20, 50],
  onPageSizeChange,
  size = "sm",
  pageSizeLabel = "Rows per page",
  className,
  "aria-label": ariaLabel = "Pagination",
  ...props
}: PaginationProps) {
  const count = Math.max(1, pageCount)
  const current = Math.min(Math.max(1, page), count)
  const selectId = React.useId()

  return (
    <nav
      data-slot="pagination"
      aria-label={ariaLabel}
      className={cn(
        "flex flex-wrap items-center font-sans text-sm leading-5 font-medium text-muted-foreground",
        size === "lg" ? "gap-6" : "gap-3",
        className
      )}
      {...props}
    >
      {pageSize !== undefined && onPageSizeChange && (
        <span className="flex items-center gap-1">
          <label htmlFor={selectId}>{pageSizeLabel}</label>
          {/* Figma: the 78px field box (Svitzer_combobox_open/md) */}
          <span className="relative">
            <select
              id={selectId}
              value={pageSize}
              onChange={(e) => onPageSizeChange(Number(e.target.value))}
              className={cn(
                "w-[78px] cursor-pointer appearance-none rounded-(--radius-2) border border-input bg-input-bg pr-7 pl-3 font-normal text-field-foreground",
                "shadow-[0_1px_3px_var(--shadow-xs)] outline-none hover:border-ring focus-visible:border-ring focus-visible:shadow-none focus-visible:ring-3 focus-visible:ring-ring-shadow",
                size === "lg" ? "h-10" : "h-8"
              )}
            >
              {pageSizeOptions.map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
            <ChevronsUpDown
              aria-hidden="true"
              strokeWidth={1.5}
              className="pointer-events-none absolute top-1/2 right-2 size-4 -translate-y-1/2 text-foreground"
            />
          </span>
        </span>
      )}

      <span>
        Page {current} of {count}
      </span>

      <span className={cn("flex flex-wrap items-center", size === "lg" && "gap-1")}>
        <Button
          variant="tertiary"
          size={size}
          leftIcon={<ChevronLeft aria-hidden="true" strokeWidth={1.5} className="size-4" />}
          disabled={current <= 1}
          onClick={() => onPageChange(current - 1)}
        >
          Previous
        </Button>
        {pageList(current, count).map((n, i) =>
          n === "…" ? (
            <span key={`gap-${i}`} aria-hidden="true" className="px-1.5">
              …
            </span>
          ) : (
            <Button
              key={n}
              variant="tertiary"
              size={size}
              aria-label={`Page ${n}`}
              aria-current={n === current ? "page" : undefined}
              onClick={() => onPageChange(n)}
              // Figma: the current page is the Button in state=active (accent fill, border)
              className="aria-[current=page]:border-border aria-[current=page]:bg-accent aria-[current=page]:font-bold"
            >
              {n}
            </Button>
          )
        )}
        <Button
          variant="tertiary"
          size={size}
          rightIcon={<ChevronRight aria-hidden="true" strokeWidth={1.5} className="size-4" />}
          disabled={current >= count}
          onClick={() => onPageChange(current + 1)}
        >
          Next
        </Button>
      </span>
    </nav>
  )
}

export { Pagination, pageList }
export type { PaginationProps }
