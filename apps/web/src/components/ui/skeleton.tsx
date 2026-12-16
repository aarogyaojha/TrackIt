import { cn } from "cn"

function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      className={cn("skeleton-shimmer-subtle rounded-md bg-accent/80 dark:bg-accent", className)}
      {...props}
    />
  )
}

export { Skeleton }
