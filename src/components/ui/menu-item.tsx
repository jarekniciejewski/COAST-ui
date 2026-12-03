/**
 * MenuItem: coded from the Figma component "Menu Item" (Figma file "COAST", node 153:1410).
 * Needs tokens.css (imported in index.css) for colors, radius and font.
 *
 * Figma property  →  prop
 *   State  Default | Hovered | Selected  → real hover; selected (sets aria-current="page")
 *   left-icon (+ icon swap)              → icon
 *   label                                → children
 *   (Top Navbar instances: white text)   → surface="dark"
 *
 * Renders a link when you pass href, otherwise a button.
 */
import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const menuItemVariants = cva(
  [
    // Figma: 36px, padding 8/16, gap 8, radius 6, SM/Medium, 22px icon
    "inline-flex h-9 shrink-0 cursor-pointer items-center gap-2 rounded-(--radius-6) px-4 py-2 whitespace-nowrap",
    "font-sans text-sm leading-5 font-medium no-underline transition-colors duration-150 outline-none",
    "[&_svg]:pointer-events-none [&_svg]:size-[22px] [&_svg]:shrink-0",
    // Figma State = Hovered
    "hover:bg-(--opacity-secondary-20)",
    "focus-visible:ring-2 focus-visible:ring-offset-2",
    // Figma State = Selected
    "aria-[current=page]:bg-secondary aria-[current=page]:text-white",
  ].join(" "),
  {
    variants: {
      surface: {
        light: "text-field-foreground focus-visible:ring-ring",
        dark: "text-white focus-visible:ring-white focus-visible:ring-offset-popover-foreground",
      },
    },
    defaultVariants: { surface: "light" },
  }
)

type MenuItemProps = VariantProps<typeof menuItemVariants> & {
  icon?: React.ReactNode
  selected?: boolean
  className?: string
  children: React.ReactNode
} & (
    | ({ href: string } & Omit<React.ComponentProps<"a">, "children" | "className">)
    | ({ href?: undefined } & Omit<React.ComponentProps<"button">, "children" | "className">)
  )

function MenuItem({ icon, selected, surface, className, children, ...props }: MenuItemProps) {
  const classes = cn(menuItemVariants({ surface }), className)
  const content = (
    <>
      {icon}
      <span data-slot="menu-item-label">{children}</span>
    </>
  )

  if (props.href !== undefined) {
    const linkProps = props as unknown as React.ComponentProps<"a">
    return (
      <a data-slot="menu-item" aria-current={selected ? "page" : undefined} className={classes} {...linkProps}>
        {content}
      </a>
    )
  }
  const { type = "button", ...rest } = props as unknown as React.ComponentProps<"button">
  return (
    <button data-slot="menu-item" type={type} aria-current={selected ? "page" : undefined} className={classes} {...rest}>
      {content}
    </button>
  )
}

export { MenuItem, menuItemVariants }
export type { MenuItemProps }
