import { cn } from "@/lib/utils";

interface StatusDotProps {
  status: "active" | "inactive" | "pending" | "live" | "error";
  label?: string;
  className?: string;
}

const statusStyles = {
  active: "bg-emerald-500",
  inactive: "bg-muted-foreground/40",
  pending: "bg-amber-500",
  live: "bg-emerald-500 animate-pulse-dot",
  error: "bg-destructive",
};

export function StatusDot({ status, label, className }: StatusDotProps) {
  return (
    <span className={cn("inline-flex items-center gap-1.5", className)}>
      <span className={cn("w-2 h-2 rounded-full shrink-0", statusStyles[status])} />
      {label && <span className="text-xs font-medium text-muted-foreground">{label}</span>}
    </span>
  );
}
