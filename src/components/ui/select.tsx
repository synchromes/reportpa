import * as React from "react"
import { cn } from "@/lib/utils"
import { ChevronDown } from "lucide-react"

export interface SelectProps
  extends React.SelectHTMLAttributes<HTMLSelectElement> {
  icon?: boolean;
}

const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, children, icon = true, ...props }, ref) => {
    return (
      <div className="relative">
        <select
          className={cn(
            "flex h-10 w-full rounded-md border px-3 py-2 text-sm",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2",
            "disabled:cursor-not-allowed disabled:opacity-50",
            "appearance-none cursor-pointer transition-all",
            "bg-white/10 backdrop-blur-sm border-white/30 text-white",
            "hover:bg-white/15 hover:border-white/40",
            "[&>option]:bg-slate-800 [&>option]:text-white",
            "[&>option:hover]:bg-slate-700",
            "[&>option:checked]:bg-blue-600",
            icon && "pr-10",
            className
          )}
          ref={ref}
          {...props}
        >
          {children}
        </select>
        {icon && (
          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/70 pointer-events-none" />
        )}
      </div>
    )
  }
)
Select.displayName = "Select"

export { Select }
