/**
 * Badge: coded from the Figma component "Svitzer Badge" (Figma file "COAST", node 143:3959).
 * Needs tokens.css (imported in index.css) for colors, radius and font.
 *
 * Figma property  →  prop
 *   Style   Primary | Warning | Destructive | Canceled | Success  → variant
 *   Size    sm | md | lg                                         → size (20 / 22 / 26 px)
 *   Status  Default | Hover | Focus                              → real browser states, on removable badges
 *   Left Icon (+ icon swap)                                      → icon
 *   Avatar                                                       → avatar
 *   Closable                                                     → onRemove (shows the x button)
 *   label                                                        → children
 *
 * The label stays dark in every style; the outline and the icons take the style colour.
 */
import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { X } from "lucide-react"

import { cn } from "@/lib/utils"

const badgeVariants = cva(
  [
    "inline-flex shrink-0 items-center rounded-md border bg-transparent whitespace-nowrap align-middle",
    "font-sans text-xs leading-4 font-medium text-field-foreground",
    "transition-[opacity,background-color,border-color,box-shadow] duration-150",
  ].join(" "),
  {
    variants: {
      variant: {
        primary: "border-border-muted",
        warning: "border-warning",
        destructive: "border-destructive",
        canceled: "border-input",
        success: "border-success",
      },
      size: {
        sm: "h-5 gap-1 px-1.5", // Figma: 20px, padding 2/6, gap 4
        md: "h-[22px] gap-1 px-2", // Figma: 22px, padding 2/8, gap 4
        lg: "h-[26px] gap-1.5 px-3", // Figma: 26px, padding 4/12, gap 6
      },
      // Figma Status=Hover / Focus: only removable badges react to the pointer and keyboard
      interactive: {
        true: [
          "hover:bg-(--opacity-secondary-20) hover:opacity-80",
          "focus-within:bg-(--opacity-secondary-10) focus-within:opacity-90 focus-within:ring-3 focus-within:ring-ring-shadow",
        ].join(" "),
        false: "",
      },
    },
    compoundVariants: [
      // Hover / focus outline: ring for Primary, the style colour for the others
      { interactive: true, variant: "primary", class: "hover:border-ring focus-within:border-ring" },
    ],
    defaultVariants: { variant: "primary", size: "md", interactive: false },
  }
)

// Icons take the style colour (Figma: the icon strokes use field-foreground / warning / destructive / input / success)
const ICON_COLOR = {
  primary: "text-field-foreground",
  warning: "text-warning",
  destructive: "text-destructive",
  canceled: "text-input",
  success: "text-success",
} as const

// Figma: the left icon is 8 / 10 / 12 px; avatar and close icon are 12 px at every size
const ICON_SIZE = { sm: "size-2", md: "size-2.5", lg: "size-3" } as const

type BadgeProps = Omit<React.ComponentProps<"span">, "children"> &
  Omit<VariantProps<typeof badgeVariants>, "interactive"> & {
    children: React.ReactNode
    /** Icon before the label (Figma: Left Icon), e.g. from lucide-react. */
    icon?: React.ReactNode
    /** Small round picture before the label (Figma: Avatar), e.g. an <img> or initials. */
    avatar?: React.ReactNode
    /** Shows the x button (Figma: Closable) and is called when it's pressed. */
    onRemove?: () => void
    /** Screen-reader name of the x button. Defaults to "Remove" + the label when the label is text. */
    removeLabel?: string
  }

function Badge({
  className,
  variant = "primary",
  size = "md",
  icon,
  avatar,
  onRemove,
  removeLabel,
  children,
  ...props
}: BadgeProps) {
  const tone = ICON_COLOR[variant ?? "primary"]
  const closeName = removeLabel ?? (typeof children === "string" ? `Remove ${children}` : "Remove")

  return (
    <span
      data-slot="badge"
      className={cn(badgeVariants({ variant, size, interactive: !!onRemove }), className)}
      {...props}
    >
      {icon && (
        <span aria-hidden="true" className={cn("grid shrink-0 [&_svg]:size-full", ICON_SIZE[size ?? "md"], tone)}>
          {icon}
        </span>
      )}
      {avatar && (
        <span aria-hidden="true" className="grid size-3 shrink-0 place-items-center overflow-hidden rounded-full bg-avatar-bg text-[7px] font-semibold">
          {avatar}
        </span>
      )}
      {children}
      {onRemove && (
        <button
          type="button"
          aria-label={closeName}
          onClick={(e) => {
            e.stopPropagation()
            onRemove()
          }}
          className={cn("grid size-3 shrink-0 cursor-pointer place-items-center rounded-sm outline-none", tone)}
        >
          <X aria-hidden="true" strokeWidth={1.5} className="size-3" />
        </button>
      )}
    </span>
  )
}

export { Badge, badgeVariants }
export type { BadgeProps }
