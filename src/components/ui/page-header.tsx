import * as React from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

interface PageHeaderProps {
  title: string;
  description?: string;
  icon?: LucideIcon;
  badge?: string;
  badgeVariant?: "default" | "brand" | "success" | "warning" | "info" | "destructive";
  action?: React.ReactNode;
  className?: string;
}

export function PageHeader({
  title,
  description,
  icon: Icon,
  badge,
  badgeVariant = "brand",
  action,
  className,
}: PageHeaderProps) {
  return (
    <div className={cn("flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8", className)}>
      <div>
        {(Icon || badge) && (
          <div className="flex items-center gap-2 mb-1.5">
            {Icon && <Icon className="w-5 h-5 text-primary" />}
            {badge && <Badge variant={badgeVariant}>{badge}</Badge>}
          </div>
        )}
        <h1 className="font-display font-bold text-2xl md:text-3xl tracking-tight">{title}</h1>
        {description && (
          <p className="text-muted-foreground text-sm mt-1.5 leading-relaxed">{description}</p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
