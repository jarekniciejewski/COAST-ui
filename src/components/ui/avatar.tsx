/**
 * Avatar: coded from the Figma components "Avatar" (node 153:1429) and "Modifier / Indicator"
 * (node 153:1559) in the Figma file "COAST". Needs tokens.css (imported in index.css).
 *
 * Figma property  →  prop
 *   Shape      Circle | Rounded                                   → shape
 *   Type       Image | Placeholder Initials | Placeholder Icon     → src (image), initials, or neither (user icon)
 *   Ring       True | False                                       → ring
 *   Indicator  True | False  +  Modifier / Indicator Type         → status: "online" | "away" | "busy" | "offline"
 *   (Top Navbar instance: 34px, field-foreground fill, white 1.5 stroke) → variant="navbar"
 *
 * Give it a name with `alt` (the person's name). With a status, the name gets the status added,
 * e.g. "Viktor Berg, online", because the dot alone is only a colour.
 */
import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { User } from "lucide-react"

import { cn } from "@/lib/utils"

const avatarVariants = cva(
  "relative inline-grid shrink-0 place-items-center align-middle font-sans text-base leading-6 font-normal select-none",
  {
    variants: {
      variant: {
        // Figma Avatar: 32px, avatar-bg fill, Base/Regular initials in field-foreground
        default: "size-8 bg-avatar-bg text-field-foreground",
        // Figma Top Navbar: the Avatar instance is 34px, field-foreground fill, white 1.5px stroke
        navbar: "size-[34px] bg-field-foreground text-white ring-[1.5px] ring-white",
      },
      shape: {
        circle: "rounded-full",
        rounded: "rounded-(--radius-2)",
      },
      // Figma Ring = True: 2px stroke in ring
      ring: { true: "", false: "" },
    },
    compoundVariants: [{ variant: "default", ring: true, class: "ring-2 ring-ring" }],
    defaultVariants: { variant: "default", shape: "circle", ring: false },
  }
)

const STATUS = {
  online: { label: "online", className: "bg-success" },
  away: { label: "away", className: "bg-warning" },
  busy: { label: "busy", className: "bg-destructive" },
  offline: { label: "offline", className: "bg-avatar-bg" },
} as const

type AvatarStatus = keyof typeof STATUS

/** Figma "Modifier / Indicator": an 8px dot with a 2px muted outline. */
function StatusIndicator({ status, className, ...props }: React.ComponentProps<"span"> & { status: AvatarStatus }) {
  return (
    <span
      data-slot="status-indicator"
      aria-hidden="true"
      className={cn("inline-block size-2 shrink-0 rounded-full ring-2 ring-muted", STATUS[status].className, className)}
      {...props}
    />
  )
}

type AvatarProps = Omit<React.ComponentProps<"span">, "children"> &
  VariantProps<typeof avatarVariants> & {
    /** Image URL (Figma Type = Image) */
    src?: string
    /** The person's name; used as the accessible name and for the image alt text */
    alt?: string
    /** Up to two letters (Figma Type = Placeholder Initials). Without src or initials, the user icon shows. */
    initials?: string
    /** Status dot (Figma Indicator = True) */
    status?: AvatarStatus
  }

function Avatar({ variant, shape, ring, src, alt, initials, status, className, ...props }: AvatarProps) {
  const [failed, setFailed] = React.useState(false)
  React.useEffect(() => setFailed(false), [src])

  const name = [alt, status && STATUS[status].label].filter(Boolean).join(", ")
  const showImage = src && !failed

  return (
    <span
      data-slot="avatar"
      role={name ? "img" : undefined}
      aria-label={name || undefined}
      aria-hidden={name ? undefined : true}
      className={cn(avatarVariants({ variant, shape, ring }), className)}
      {...props}
    >
      {showImage ? (
        <img
          src={src}
          alt=""
          onError={() => setFailed(true)}
          className={cn("size-full object-cover", shape === "rounded" ? "rounded-(--radius-2)" : "rounded-full")}
        />
      ) : initials ? (
        <span aria-hidden="true">{initials.slice(0, 2).toUpperCase()}</span>
      ) : (
        <User aria-hidden="true" className="size-6" strokeWidth={1.5} />
      )}
      {/* Figma: the indicator sits at the top right (x 19, y -3 on a 32px avatar) */}
      {status && <StatusIndicator status={status} className="absolute -top-[3px] right-[5px]" />}
    </span>
  )
}

export { Avatar, StatusIndicator, avatarVariants }
export type { AvatarProps, AvatarStatus }
