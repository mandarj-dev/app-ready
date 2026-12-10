import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

const buttonVariants = cva(
  "group/button inline-flex shrink-0 cursor-pointer items-center justify-center rounded-lg border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-[color,background-color,border-color,transform,opacity] duration-150 outline-none select-none focus-visible:ring-2 focus-visible:ring-[var(--lab-teal)]/50 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--background)] hover:-translate-y-px active:scale-[0.97] disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:translate-y-0 disabled:active:scale-100 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/30 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "border-[color-mix(in_srgb,var(--lab-teal)_40%,transparent)] bg-[var(--lab-teal)] text-[var(--primary-foreground)] hover:brightness-110",
        outline:
          "border-[var(--lab-line)] bg-transparent text-[var(--lab-ink)] hover:border-[color-mix(in_srgb,var(--lab-teal)_40%,transparent)] hover:bg-white/[0.07]",
        secondary:
          "border-[var(--lab-line)] bg-[var(--lab-panel-2)] text-[var(--lab-ink)] hover:border-[var(--input)] hover:bg-[var(--accent)]",
        ghost:
          "text-[var(--lab-muted)] hover:bg-white/[0.07] hover:text-[var(--lab-ink)] hover:translate-y-0",
        destructive:
          "border-rose-400/30 bg-rose-500/10 text-rose-200 hover:border-rose-400/45 hover:bg-rose-500/16",
        link: "rounded-md text-[var(--lab-teal)] underline-offset-4 hover:underline hover:translate-y-0 active:scale-100",
      },
      size: {
        default: "h-10 min-h-10 gap-2 px-4",
        xs: "h-8 min-h-8 gap-1.5 rounded-lg px-2.5 text-xs",
        sm: "h-9 min-h-9 gap-1.5 rounded-lg px-3 text-[0.8125rem]",
        lg: "h-11 min-h-11 gap-2 px-5 text-[0.9375rem]",
        icon: "size-10",
        "icon-xs": "size-8 rounded-lg [&_svg:not([class*='size-'])]:size-3.5",
        "icon-sm": "size-9 rounded-lg",
        "icon-lg": "size-11",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
