import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

/* Кнопки как в тетради: синяя с тенью красной ручкой, контурная — синей рамкой */
const PRESS =
  "hover:-translate-x-px hover:-translate-y-px active:not-aria-[haspopup]:translate-x-px active:not-aria-[haspopup]:translate-y-px active:not-aria-[haspopup]:shadow-none motion-reduce:hover:translate-none motion-reduce:active:translate-none"

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-xl border-2 bg-clip-padding text-sm cursor-pointer font-bold whitespace-nowrap transition-[transform,box-shadow,background-color,color,border-color] duration-150 outline-none select-none focus-visible:ring-3 focus-visible:ring-ring/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: `border-transparent bg-primary text-primary-foreground shadow-pen hover:shadow-pen-lg disabled:shadow-none ${PRESS}`,
        outline: "border-ink bg-card text-ink hover:bg-secondary aria-expanded:bg-secondary",
        secondary: "border-transparent bg-st-butter text-note-ink hover:bg-st-butter/85 aria-expanded:bg-st-butter/85",
        ghost:
          "border-transparent text-foreground hover:bg-secondary aria-expanded:bg-secondary",
        destructive: "border-destructive bg-card text-destructive hover:bg-destructive/10 focus-visible:ring-destructive/30",
        link: "border-transparent text-ink underline decoration-[1.5px] underline-offset-3 hover:text-pen",
      },
      size: {
        default:
          "h-10 gap-2 px-4 has-data-[icon=inline-end]:pr-3 has-data-[icon=inline-start]:pl-3",
        xs: "h-6 gap-1 rounded-md px-2 text-xs has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-8 gap-1 rounded-lg px-2.5 text-[0.8rem] has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-12 gap-2.5 px-6 text-base has-data-[icon=inline-end]:pr-5 has-data-[icon=inline-start]:pl-5",
        icon: "size-10",
        "icon-xs":
          "size-6 rounded-md [&_svg:not([class*='size-'])]:size-3",
        "icon-sm":
          "size-7 rounded-lg",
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
