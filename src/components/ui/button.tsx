import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

const buttonVariants = cva(
  "group/button inline-flex shrink-0 cursor-pointer items-center justify-center rounded-xl border border-transparent bg-clip-padding text-sm font-semibold whitespace-nowrap transition-[color,background-color,border-color,box-shadow,transform,opacity] duration-200 outline-none select-none focus-visible:ring-2 focus-visible:ring-[var(--lab-teal)]/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#090b0f] active:scale-[0.98] disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-45 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/30 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "border-[rgba(45,212,191,0.35)] bg-[var(--lab-teal)] text-[var(--primary-foreground)] shadow-[0_10px_28px_-14px_rgba(45,212,191,0.85)] hover:brightness-110 hover:shadow-[0_14px_32px_-12px_rgba(45,212,191,0.95)]",
        outline:
          "border-[var(--lab-line)] bg-[rgba(24,28,38,0.72)] text-[var(--lab-ink)] backdrop-blur-md hover:border-[rgba(45,212,191,0.4)] hover:bg-[rgba(45,212,191,0.08)] hover:text-[var(--lab-ink)]",
        secondary:
          "border-[var(--lab-line)] bg-[var(--lab-panel-2)] text-[var(--lab-ink)] hover:border-[#3a4256] hover:bg-[#1c2130]",
        ghost:
          "text-[var(--lab-muted)] hover:bg-white/5 hover:text-[var(--lab-ink)]",
        destructive:
          "border-rose-500/35 bg-rose-500/12 text-rose-200 hover:border-rose-400/50 hover:bg-rose-500/20",
        link: "rounded-md text-[var(--lab-teal)] underline-offset-4 hover:underline",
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
