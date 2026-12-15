import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-medium transition-[color,background-color,border-color,transform] duration-[var(--motion-fast)] ease-[var(--motion-easing)] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-muted disabled:text-foreground/60 disabled:opacity-100 disabled:shadow-none disabled:hover:bg-muted disabled:focus-visible:border-input disabled:focus-visible:ring-0 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 min-h-11 h-11 sm:min-h-10 sm:h-10 shadow-none",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/90",
        tonal: "border-0 bg-accent text-primary-text hover:bg-accent/80",
        destructive:
          "border-0 bg-destructive text-destructive-foreground hover:bg-destructive/90",
        "destructive-subtle":
          "border-0 bg-transparent text-destructive hover:bg-destructive/10 hover:text-destructive",
        outline:
          "border border-input bg-background text-foreground hover:border-foreground/40 hover:bg-accent hover:text-accent-foreground",
        secondary: "border-0 bg-accent text-primary-text hover:bg-accent/80",
        ghost: "border-0 bg-transparent text-foreground hover:bg-accent hover:text-accent-foreground",
        link: "border-0 bg-transparent p-0 text-primary-text underline-offset-4 hover:underline",
      },
      size: {
        default: "px-4 py-2",
        sm: "min-h-11 h-11 px-3 text-xs sm:min-h-10 sm:h-8",
        lg: "min-h-11 h-11 px-8 sm:min-h-12 sm:h-12",
        icon: "min-h-11 min-w-11 h-11 w-11 p-0 sm:min-h-10 sm:min-w-10 sm:h-10 sm:w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }), "shadow-none")}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button, buttonVariants }
