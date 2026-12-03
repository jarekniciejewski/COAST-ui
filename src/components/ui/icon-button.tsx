/**
 * IconButton: coded from the Figma component "Icon Button" (Figma file "COAST", node 115:3915).
 * An icon-only Button: same styles, tones, sizes and states, but square.
 * Needs tokens.css (imported in index.css) for the colors, radius and font.
 *
 * Figma property  →  prop
 *   style  primary | secondary | tertiary           → variant
 *          …_success | …_warning | …_error/_destructive → tone
 *   size   sm | lg                                  → size (32 × 32 / 40 × 40 px)
 *   state  enabled | hover | active | focus | disable → real browser states
 *          (:hover, :active, :focus-visible, disabled attribute)
 *   Icon (instance swap)                            → children (one 16px icon)
 *
 * There is no visible text, so always give it an `aria-label`.
 */
import * as React from "react"
import { type VariantProps } from "class-variance-authority"

import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

// Figma: sm is 32 × 32 with 8px padding, lg is 40 × 40 with 12px padding; the 16px icon sits in the middle
const ICON_BUTTON_SIZE = { sm: "size-8 px-0", lg: "size-10 px-0" } as const

type IconButtonProps = Omit<React.ComponentProps<"button">, "aria-label"> &
  VariantProps<typeof buttonVariants> & {
    /** What the button does, read out by screen readers (e.g. "Next month"). */
    "aria-label": string
  }

function IconButton({ className, variant, tone, size, type = "button", children, ...props }: IconButtonProps) {
  return (
    <button
      type={type}
      data-slot="icon-button"
      className={cn(buttonVariants({ variant, tone, size }), ICON_BUTTON_SIZE[size ?? "sm"], className)}
      {...props}
    >
      {children}
    </button>
  )
}

export { IconButton }
export type { IconButtonProps }
