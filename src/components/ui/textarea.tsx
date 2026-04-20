import * as React from "react"
import { cn } from "@/lib/utils"

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, ...props }, ref) => {
    return (
      <textarea
        className={cn(
          "flex min-h-[100px] w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm leading-relaxed",
          "ring-offset-background transition-all duration-200 resize-none",
          "placeholder:text-muted-foreground/60",
          "hover:border-ring/40",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/20 focus-visible:border-ring/60",
          "focus-visible:shadow-[0_0_0_3px_hsl(var(--ring)/0.08)]",
          "disabled:cursor-not-allowed disabled:opacity-50 disabled:bg-muted/50",
          "aria-[invalid=true]:border-destructive aria-[invalid=true]:ring-destructive/20",
          className
        )}
        ref={ref}
        {...props}
      />
    )
  }
)
Textarea.displayName = "Textarea"

export { Textarea }
