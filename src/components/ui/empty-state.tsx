import * as React from "react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
  onAction?: () => void;
  className?: string;
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  actionHref,
  onAction,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center py-16 px-6 text-center",
        "border border-dashed border-border/60 rounded-2xl bg-muted/5",
        "animate-fade-in",
        className
      )}
    >
      <div className="w-14 h-14 rounded-2xl bg-muted/80 flex items-center justify-center mb-4">
        <Icon className="w-7 h-7 text-muted-foreground/40" />
      </div>
      <h3 className="font-display font-semibold text-lg mb-1.5">{title}</h3>
      <p className="text-muted-foreground text-sm max-w-xs mb-6 leading-relaxed">{description}</p>
      {actionHref && actionLabel && (
        <Button variant="outline" size="sm" asChild>
          <Link href={actionHref}>{actionLabel}</Link>
        </Button>
      )}
      {onAction && actionLabel && !actionHref && (
        <Button variant="outline" size="sm" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
