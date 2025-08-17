import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-all disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-white shadow-brand hover:bg-primary/90 hover:shadow-brand-lg transform hover:-translate-y-0.5 transition-all duration-200",
        destructive:
          "bg-semantic-error text-white shadow-xs hover:bg-semantic-error/90 focus-visible:ring-semantic-error/20",
        outline:
          "border-2 border-gray-200 bg-transparent text-black shadow-xs hover:bg-black/10 hover:border-brand-secondary",
        secondary:
          "bg-brand-secondary text-white shadow-xs hover:bg-brand-secondary/90 hover:shadow-lg transform hover:-translate-y-0.5 transition-all duration-200",
        ghost:
          "text-black hover:bg-semantic-info/10 hover:text-semantic-info",
        link: "text-semantic-info underline-offset-4 hover:underline hover:text-brand-secondary",
        accent: "bg-semantic-info text-white shadow-brand hover:bg-semantic-info/90 transform hover:-translate-y-0.5 transition-all duration-200",
        warning: "bg-semantic-warning text-white shadow-xs hover:bg-semantic-warning/90",
        success: "bg-semantic-success text-white shadow-success hover:bg-semantic-success/90",
      },
      size: {
        default: "h-9 px-4 py-2 has-[>svg]:px-3",
        sm: "h-8 rounded-md gap-1.5 px-3 has-[>svg]:px-2.5",
        lg: "h-10 rounded-md px-6 has-[>svg]:px-4",
        icon: "size-9",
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
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot : "button"

  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
