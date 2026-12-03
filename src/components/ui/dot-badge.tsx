/**
 * DotBadge: coded from the Figma component "Dot Badge" (Figma file "COAST", node 149:4510).
 * Needs tokens.css (imported in index.css) for colors and font.
 *
 * Figma property  →  prop
 *   Style  Primary | Secondary | Info | Success | Warning | Destructive  → variant
 *   Stats  Default | Hover                                             → real hover (80%) when inside a link or button
 *   Size md, Shape Round                                               → fixed: an 8px dot, 16px high
 *   label                                                              → children (leave out for a dot on its own)
 *
 * On its own (no children) it marks something new, e.g. on an icon button. Give that button
 * an accessible name that says so ("Tasks, 3 new"), because the dot itself is hidden from screen readers.
 */
import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const dotVariants = cva("size-2 shrink-0 rounded-full", {
  variants: {
    variant: {
      primary: "bg-primary",
      secondary: "bg-secondary",
      info: "bg-info",
      success: "bg-success",
      warning: "bg-warning",
      destructive: "bg-destructive",
    },
  },
  defaultVariants: { variant: "primary" },
})

type DotBadgeProps = React.ComponentProps<"span"> & VariantProps<typeof dotVariants>

function DotBadge({ variant, className, children, ...props }: DotBadgeProps) {
  return (
    <span
      data-slot="dot-badge"
      className={cn(
        "inline-flex h-4 items-center gap-1.5 text-xs leading-4 font-medium whitespace-nowrap text-muted-foreground",
        "transition-opacity duration-150 [a:hover_&]:opacity-80 [button:hover_&]:opacity-80",
        className
      )}
      {...props}
    >
      <span aria-hidden="true" className={dotVariants({ variant })} />
      {children}
    </span>
  )
}

export { DotBadge, dotVariants }
export type { DotBadgeProps }
