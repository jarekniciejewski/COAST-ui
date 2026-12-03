/**
 * TopNavbar: coded from the Figma component "Top Navbar" (Figma file "COAST", node 148:7454, Theme = Dark).
 * Built from the COAST SvitzerLogo, MenuItem and Avatar. Needs tokens.css (imported in index.css).
 *
 * Figma layer  →  prop
 *   Top Bar: 60px, popover-foreground fill, padding 12/32       → fixed
 *   Logo (Svitzer Logo, white)                                 → logo (defaults to <SvitzerLogo />), logoHref
 *   Row of Menu Items, gap 40                                  → items, value, onValueChange
 *   Avatar (34px, white ring)                                  → account (any node, e.g. <Avatar variant="navbar" />)
 *
 * It narrows with the space it gets (container queries, not the window): first the gaps tighten,
 * then the labels hide (icons stay, with their names for screen readers), and below 560px the
 * items move into a menu behind a button.
 */
import * as React from "react"
import { Menu as MenuIcon, X } from "lucide-react"

import { MenuItem } from "@/components/ui/menu-item"
import { SvitzerLogo } from "@/components/ui/svitzer-logo"
import { cn } from "@/lib/utils"

type TopNavbarItem = {
  id: string
  label: string
  icon?: React.ReactNode
  /** Makes the item a link. Leave it out to handle navigation yourself with onValueChange. */
  href?: string
}

type TopNavbarProps = Omit<React.ComponentProps<"nav">, "children"> & {
  items: readonly TopNavbarItem[]
  /** The id of the selected item (controlled) */
  value?: string
  defaultValue?: string
  onValueChange?: (id: string, item: TopNavbarItem) => void
  logo?: React.ReactNode
  logoHref?: string
  onLogoClick?: React.MouseEventHandler<HTMLAnchorElement>
  /** Right-hand slot, e.g. the user's Avatar or an account menu */
  account?: React.ReactNode
  /** Label for the menu button on narrow screens */
  menuLabel?: string
}

function TopNavbar({
  items,
  value: valueProp,
  defaultValue,
  onValueChange,
  logo,
  logoHref = "/",
  onLogoClick,
  account,
  menuLabel = "Menu",
  className,
  "aria-label": ariaLabel = "Main",
  ...props
}: TopNavbarProps) {
  const [uncontrolled, setUncontrolled] = React.useState(defaultValue)
  const value = valueProp ?? uncontrolled
  const [open, setOpen] = React.useState(false)
  const rootRef = React.useRef<HTMLElement>(null)
  const buttonRef = React.useRef<HTMLButtonElement>(null)
  const listId = React.useId()

  // Close the narrow-screen menu on Escape or a click outside
  React.useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false)
        buttonRef.current?.focus()
      }
    }
    const onPointer = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener("keydown", onKey)
    document.addEventListener("pointerdown", onPointer)
    return () => {
      document.removeEventListener("keydown", onKey)
      document.removeEventListener("pointerdown", onPointer)
    }
  }, [open])

  const select = (item: TopNavbarItem) => {
    if (valueProp === undefined) setUncontrolled(item.id)
    onValueChange?.(item.id, item)
    setOpen(false)
  }

  return (
    <nav
      ref={rootRef}
      data-slot="top-navbar"
      aria-label={ariaLabel}
      className={cn("@container relative w-full bg-popover-foreground text-white", className)}
      {...props}
    >
      <div className="flex h-[60px] items-center justify-between gap-6 px-4 py-3 @min-[560px]:px-8 @min-[1100px]:gap-10">
        <a
          href={logoHref}
          onClick={onLogoClick}
          className="shrink-0 rounded-(--radius-2) text-white outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-4 focus-visible:ring-offset-popover-foreground"
        >
          {logo ?? <SvitzerLogo />}
        </a>

        <div className="flex min-w-0 items-center gap-4 @min-[1100px]:gap-10">
          <button
            ref={buttonRef}
            type="button"
            aria-expanded={open}
            aria-controls={listId}
            onClick={() => setOpen((o) => !o)}
            className="inline-flex size-9 cursor-pointer items-center justify-center rounded-(--radius-6) text-white outline-none hover:bg-(--opacity-secondary-20) focus-visible:ring-2 focus-visible:ring-white @min-[560px]:hidden"
          >
            {open ? <X className="size-[22px]" strokeWidth={1.5} /> : <MenuIcon className="size-[22px]" strokeWidth={1.5} />}
            <span className="sr-only">{menuLabel}</span>
          </button>

          <ul
            id={listId}
            className={cn(
              "m-0 list-none p-0",
              // Narrow: a panel under the bar
              "absolute inset-x-0 top-[60px] z-20 flex-col gap-1 bg-popover-foreground px-4 pt-2 pb-4 shadow-[0_12px_24px_rgb(0_0_0/0.25)]",
              open ? "flex" : "hidden",
              // Wider: one row in the bar (Figma Row: gap 40, padding 0/20)
              "@min-[560px]:static @min-[560px]:flex @min-[560px]:flex-row @min-[560px]:items-center @min-[560px]:gap-2 @min-[560px]:bg-transparent @min-[560px]:p-0 @min-[560px]:shadow-none",
              "@min-[1100px]:gap-10 @min-[1100px]:px-5"
            )}
          >
            {items.map((item) => {
              const common = {
                icon: item.icon,
                surface: "dark" as const,
                selected: item.id === value,
                title: item.label,
                className: cn(
                  "w-full justify-start @min-[560px]:w-auto",
                  // Mid widths: icons only, labels stay for screen readers
                  "@min-[560px]:@max-[899px]:px-[7px] @min-[560px]:@max-[899px]:[&_[data-slot=menu-item-label]]:sr-only"
                ),
              }
              return (
                <li key={item.id} className="flex">
                  {item.href ? (
                    <MenuItem {...common} href={item.href} onClick={() => select(item)}>
                      {item.label}
                    </MenuItem>
                  ) : (
                    <MenuItem {...common} onClick={() => select(item)}>
                      {item.label}
                    </MenuItem>
                  )}
                </li>
              )
            })}
          </ul>

          {account && <div className="flex shrink-0 items-center">{account}</div>}
        </div>
      </div>
    </nav>
  )
}

export { TopNavbar }
export type { TopNavbarItem, TopNavbarProps }
