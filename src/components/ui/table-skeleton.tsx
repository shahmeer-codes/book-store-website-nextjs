import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

interface TableSkeletonProps {
  columns?: number;
  rows?: number;
  showAvatar?: boolean;
  className?: string;
}

export function TableSkeleton({ columns = 5, rows = 6, showAvatar = true, className }: TableSkeletonProps) {
  return (
    <div className={cn("space-y-0", className)}>
      {/* Header */}
      <div className="flex items-center gap-4 px-4 py-3 border-b border-border bg-muted/30 rounded-t-lg">
        {Array.from({ length: columns }).map((_, i) => (
          <Skeleton
            key={`h-${i}`}
            className={cn("h-3", i === 0 ? "w-32" : i === columns - 1 ? "w-8 ml-auto" : "w-20")}
          />
        ))}
      </div>
      {/* Rows */}
      {Array.from({ length: rows }).map((_, rowIdx) => (
        <div
          key={rowIdx}
          className="flex items-center gap-4 px-4 py-3.5 border-b border-border/50"
        >
          {showAvatar && rowIdx >= 0 && (
            <Skeleton className="w-8 h-8 rounded-full shrink-0" />
          )}
          {Array.from({ length: columns - (showAvatar ? 1 : 0) }).map((_, colIdx) => (
            <Skeleton
              key={`r${rowIdx}-c${colIdx}`}
              className={cn(
                "h-3.5",
                colIdx === 0 ? "w-36" : colIdx === 1 ? "w-28" : "w-16",
                colIdx === columns - 2 && "ml-auto"
              )}
            />
          ))}
        </div>
      ))}
    </div>
  );
}
