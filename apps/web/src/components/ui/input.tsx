import * as React from "react"

import { cn } from "@/lib/utils"

const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "flex h-11 min-h-11 w-full rounded-[10px] border border-input bg-background px-3 py-1 text-sm text-foreground caret-primary transition-[color,background-color,border-color,box-shadow] duration-[var(--motion-fast)] ease-[var(--motion-easing)] placeholder:text-placeholder hover:border-foreground/30 focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-foreground/60 disabled:opacity-100 disabled:hover:border-input disabled:focus-visible:border-input disabled:focus-visible:ring-0 read-only:cursor-default read-only:bg-muted/30 aria-invalid:border-destructive aria-invalid:focus-visible:border-destructive aria-invalid:focus-visible:ring-destructive sm:h-10 sm:min-h-10 file:border-0 file:bg-transparent file:text-sm file:font-medium",
          className
        )}
        ref={ref}
        {...props}
      />
    )
  }
)
Input.displayName = "Input"

export { Input }
