/**
 * Combobox: coded from the Figma components "Switzer_combobox" (node 141:2876, the field) and
 * "Svitzer_combobox_open" (node 141:2845, the open list) in the Figma file "COAST".
 * Needs tokens.css (imported in index.css) for colors, radius, shadows and font.
 *
 * Figma property  →  prop
 *   Size      md | sm                                    → size (36 / 32 px field)
 *   State     default | warning | error                  → status
 *             hover, focus, *_hover, *_focus             → real browser states
 *             disabled                                   → disabled
 *   Variants  Inactive | Active                          → placeholder vs. a picked value
 *   Top (Label, Top right label)                         → label, topRightLabel
 *   Bottom (Bottom left label + icon, Bottom right label) → helperText, bottomRightLabel
 *   Svitzer_combobox_open: search box, option list, "Clear selection" row
 *   Show Badges (badge1–4)                               → multiple (picked values shown as badges)
 *   Option sub-label ("Recent Posts", hidden by default)  → option.description
 *
 * Keyboard: Arrow keys, Enter or Space open it; type to filter; Arrow keys move; Enter picks;
 * Escape closes. With `multiple`, Backspace in an empty search removes the last value.
 */
import * as React from "react"
import { cva } from "class-variance-authority"
import { Check, ChevronsUpDown, OctagonAlert, Search, TriangleAlert, X } from "lucide-react"

import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

type ComboboxOption = {
  value: string
  label: string
  /** Second line under the option (Figma: the hidden option sub-label). */
  description?: string
  disabled?: boolean
}

const fieldVariants = cva(
  [
    "flex w-full min-w-0 cursor-pointer items-center gap-2 rounded-md border bg-input-bg px-3 text-left text-sm leading-5",
    // resting shadow (Figma: Shadow/XS); replaced by the 3px ring (Shadow/Ring) on focus and while open
    "shadow-[0_1px_3px_var(--shadow-xs)] outline-none transition-[background-color,border-color,box-shadow] duration-150",
    "hover:bg-input-bg-disable",
    "focus-visible:bg-input-bg focus-visible:shadow-none focus-visible:ring-3 focus-visible:ring-ring-shadow",
    "aria-expanded:bg-input-bg aria-expanded:shadow-none aria-expanded:ring-3 aria-expanded:ring-ring-shadow",
    "aria-disabled:pointer-events-none aria-disabled:cursor-not-allowed aria-disabled:border-input aria-disabled:bg-input-bg-disable aria-disabled:shadow-none",
  ].join(" "),
  {
    variants: {
      size: {
        sm: "min-h-8 py-[5px]", // Figma: 32px
        md: "min-h-9 py-[7px]", // Figma: 36px, padding 8/12
      },
      status: {
        default: "border-input hover:border-ring focus-visible:border-ring aria-expanded:border-ring",
        warning: "border-warning",
        error: "border-destructive",
      },
    },
    defaultVariants: { size: "md", status: "default" },
  }
)

const STATUS_ICON = { warning: TriangleAlert, error: OctagonAlert } as const
const STATUS_COLOR = { warning: "text-warning", error: "text-destructive" } as const

type ComboboxBaseProps = {
  /** The choices. */
  options: readonly ComboboxOption[]
  /** Text above the field (Figma: Label). */
  label?: React.ReactNode
  /** Small text above the field, on the right (Figma: Top right label). */
  topRightLabel?: React.ReactNode
  /** Text below the field (Figma: Bottom left label). Gets a status icon when `status` is set. */
  helperText?: React.ReactNode
  /** Small text below the field, on the right (Figma: Bottom right label). */
  bottomRightLabel?: React.ReactNode
  size?: "sm" | "md"
  status?: "default" | "warning" | "error"
  disabled?: boolean
  /** Shown while nothing is picked. */
  placeholder?: string
  /** Placeholder of the search box in the open list. */
  searchPlaceholder?: string
  /** Shown when the search matches nothing. */
  emptyText?: string
  /** Show the "Clear selection" row once something is picked. */
  clearable?: boolean
  /** Icon before the value (Figma: Left-icon). */
  leftIcon?: React.ReactNode
  id?: string
  className?: string
}

type ComboboxSingleProps = ComboboxBaseProps & {
  multiple?: false
  /** The picked value. Pass `null` for an empty controlled field. */
  value?: string | null
  defaultValue?: string
  onValueChange?: (value: string | undefined) => void
}

type ComboboxMultipleProps = ComboboxBaseProps & {
  multiple: true
  value?: string[]
  defaultValue?: string[]
  onValueChange?: (value: string[]) => void
}

type ComboboxProps = ComboboxSingleProps | ComboboxMultipleProps

function Combobox(props: ComboboxProps) {
  const {
    options,
    label,
    topRightLabel,
    helperText,
    bottomRightLabel,
    size = "md",
    status = "default",
    disabled = false,
    placeholder = "Select",
    searchPlaceholder = "Search",
    emptyText = "No matches",
    clearable = true,
    leftIcon,
    id,
    className,
  } = props
  const multiple = props.multiple === true

  // Value: controlled when `value` is passed, otherwise kept here. Always handled as a list inside.
  const initial = props.defaultValue === undefined ? [] : Array.isArray(props.defaultValue) ? props.defaultValue : [props.defaultValue]
  const [own, setOwn] = React.useState<string[]>(initial)
  const selected: string[] =
    props.value === undefined ? own : props.value === null ? [] : Array.isArray(props.value) ? props.value : [props.value]

  function commit(next: string[]) {
    if (props.value === undefined) setOwn(next)
    if (props.multiple) props.onValueChange?.(next)
    else props.onValueChange?.(next[0])
  }

  const autoId = React.useId()
  const baseId = id ?? autoId
  const labelId = `${baseId}-label`
  const listId = `${baseId}-list`
  const helperId = `${baseId}-helper`

  const [open, setOpen] = React.useState(false)
  const [query, setQuery] = React.useState("")
  const [active, setActive] = React.useState(0)
  const rootRef = React.useRef<HTMLDivElement>(null)
  const triggerRef = React.useRef<HTMLDivElement>(null)
  const searchRef = React.useRef<HTMLInputElement>(null)

  const q = query.trim().toLowerCase()
  const shown = options.filter((o) => !q || `${o.label} ${o.description ?? ""}`.toLowerCase().includes(q))
  const labelOf = (value: string) => options.find((o) => o.value === value)?.label ?? value

  function openList() {
    if (disabled) return
    setQuery("")
    setActive(Math.max(0, options.findIndex((o) => selected.includes(o.value))))
    setOpen(true)
  }
  function closeList(refocus: boolean) {
    setOpen(false)
    if (refocus) triggerRef.current?.focus()
  }

  // Focus the search box when the list opens
  React.useEffect(() => {
    if (open) searchRef.current?.focus()
  }, [open])

  // Close on a click outside
  React.useEffect(() => {
    if (!open) return
    const onPointer = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener("pointerdown", onPointer)
    return () => document.removeEventListener("pointerdown", onPointer)
  }, [open])

  // Keep the active option in view
  React.useEffect(() => {
    if (!open) return
    document.getElementById(`${baseId}-opt-${active}`)?.scrollIntoView({ block: "nearest" })
  }, [active, open, baseId])

  function pick(option: ComboboxOption) {
    if (option.disabled) return
    if (multiple) {
      commit(selected.includes(option.value) ? selected.filter((v) => v !== option.value) : [...selected, option.value])
      searchRef.current?.focus()
    } else {
      commit([option.value])
      closeList(true)
    }
  }

  function onTriggerKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
      e.preventDefault()
      openList()
    }
  }

  function onSearchKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Escape") {
      e.preventDefault()
      closeList(true)
    } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault()
      if (shown.length) setActive((a) => (a + (e.key === "ArrowDown" ? 1 : -1) + shown.length) % shown.length)
    } else if (e.key === "Enter") {
      e.preventDefault()
      if (shown[active]) pick(shown[active])
    } else if (e.key === "Backspace" && multiple && !query && selected.length) {
      e.preventDefault()
      commit(selected.slice(0, -1))
    } else if (e.key === "Tab") {
      setOpen(false)
    }
  }

  const StatusIcon = status === "default" ? null : STATUS_ICON[status]
  const hasValue = selected.length > 0

  return (
    <div ref={rootRef} data-slot="combobox" className={cn("relative flex w-72 max-w-full flex-col", className)}>
      {(label || topRightLabel) && (
        <div className={cn("flex items-center gap-2 p-1", disabled && "opacity-50")}>
          {label && (
            <span id={labelId} className="flex-1 text-sm leading-5 font-medium text-field-foreground">
              {label}
            </span>
          )}
          {topRightLabel && <span className="ml-auto text-xs leading-4 text-muted-foreground/80">{topRightLabel}</span>}
        </div>
      )}

      <div className="relative">
        <div
          ref={triggerRef}
          id={baseId}
          role="combobox"
          tabIndex={disabled ? -1 : 0}
          aria-labelledby={label ? labelId : undefined}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={listId}
          aria-disabled={disabled || undefined}
          aria-invalid={status === "error" || undefined}
          aria-describedby={helperText ? helperId : undefined}
          onClick={() => (open ? closeList(true) : openList())}
          onKeyDown={onTriggerKeyDown}
          className={fieldVariants({ size, status })}
        >
          {leftIcon && <span className="text-muted-foreground [&_svg]:size-4">{leftIcon}</span>}
          {multiple && hasValue ? (
            <span className="flex min-w-0 flex-1 flex-wrap gap-1">
              {selected.map((v) => (
                <span
                  key={v}
                  className="inline-flex h-5 items-center gap-1 rounded-md border border-border-muted bg-background px-1.5 text-xs leading-4 font-medium text-field-foreground"
                >
                  {labelOf(v)}
                  <span
                    role="presentation"
                    title={`Remove ${labelOf(v)}`}
                    className="grid cursor-pointer place-items-center rounded-sm text-muted-foreground hover:bg-muted hover:text-field-foreground"
                    onClick={(e) => {
                      e.stopPropagation()
                      commit(selected.filter((x) => x !== v))
                    }}
                  >
                    <X className="size-3" strokeWidth={1.5} />
                  </span>
                </span>
              ))}
            </span>
          ) : (
            <span
              className={cn(
                "min-w-0 flex-1 truncate",
                hasValue ? "text-field-foreground" : "text-muted-foreground",
                disabled && "opacity-50"
              )}
            >
              {hasValue ? labelOf(selected[0]) : placeholder}
            </span>
          )}
          <ChevronsUpDown aria-hidden="true" strokeWidth={1.5} className="size-4 shrink-0 text-muted-foreground" />
        </div>

        {open && (
          <div
            className={cn(
              "absolute top-full left-0 z-50 mt-1 flex w-full flex-col gap-0.5 rounded-md border border-input bg-popover",
              "shadow-(--dropdown-shadow)"
            )}
          >
            <Input
              ref={searchRef}
              size={size === "sm" ? "md" : "lg"}
              leftIcon={<Search strokeWidth={1.5} />}
              placeholder={searchPlaceholder}
              aria-label={searchPlaceholder}
              aria-controls={listId}
              aria-activedescendant={shown[active] ? `${baseId}-opt-${active}` : undefined}
              autoComplete="off"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value)
                setActive(0)
              }}
              onKeyDown={onSearchKeyDown}
              containerClassName="-m-px w-[calc(100%+2px)]"
            />
            <ul
              id={listId}
              role="listbox"
              aria-labelledby={label ? labelId : undefined}
              aria-multiselectable={multiple || undefined}
              className="max-h-64 overflow-y-auto border-t border-border-muted p-1"
            >
              {shown.length === 0 && <li className="px-2 py-1.5 text-sm leading-5 text-muted-foreground">{emptyText}</li>}
              {shown.map((o, i) => {
                const isSelected = selected.includes(o.value)
                return (
                  <li
                    key={o.value}
                    id={`${baseId}-opt-${i}`}
                    role="option"
                    aria-selected={isSelected}
                    aria-disabled={o.disabled || undefined}
                    onPointerMove={() => setActive(i)}
                    onClick={() => pick(o)}
                    className={cn(
                      "flex min-h-8 cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-sm leading-5 text-popover-foreground",
                      i === active && "bg-muted",
                      o.disabled && "cursor-not-allowed opacity-50"
                    )}
                  >
                    <span className="min-w-0 flex-1">
                      {o.label}
                      {o.description && <span className="block text-xs leading-4 text-body-content">{o.description}</span>}
                    </span>
                    <Check
                      aria-hidden="true"
                      strokeWidth={1.5}
                      className={cn("size-4 shrink-0", isSelected ? "visible" : "invisible")}
                    />
                  </li>
                )
              })}
              {clearable && hasValue && (
                <li
                  role="option"
                  aria-selected={false}
                  onClick={() => {
                    commit([])
                    closeList(true)
                  }}
                  className="mt-1 flex min-h-8 cursor-pointer items-center rounded-b-md border-t border-input px-2 py-1.5 text-sm leading-5 text-popover-foreground hover:bg-muted"
                >
                  Clear selection
                </li>
              )}
            </ul>
          </div>
        )}
      </div>

      {(helperText || bottomRightLabel) && (
        <div className={cn("flex items-center gap-2 px-1 pt-1.5 pb-1", disabled && "opacity-50")}>
          {helperText && (
            <p id={helperId} className="flex flex-1 items-center gap-1 text-xs leading-4 text-muted-foreground/80">
              {StatusIcon && status !== "default" && (
                <StatusIcon aria-hidden="true" strokeWidth={1.5} className={cn("size-3.5 shrink-0", STATUS_COLOR[status])} />
              )}
              {helperText}
            </p>
          )}
          {bottomRightLabel && <span className="ml-auto text-xs leading-4 text-muted-foreground/80">{bottomRightLabel}</span>}
        </div>
      )}
    </div>
  )
}

export { Combobox }
export type { ComboboxProps, ComboboxOption }
