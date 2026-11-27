import * as React from "react";
import { LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface StatCardProps extends React.ComponentProps<"div"> {
  label: string;
  value: string | number;
  icon?: LucideIcon;
  description?: string;
  trend?: {
    value: string;
    isPositive?: boolean;
  };
}

export function StatCard({
  label,
  value,
  icon: Icon,
  description,
  trend,
  className,
  ...props
}: StatCardProps) {
  return (
    <Card
      className={cn(
        "rounded-2xl border border-border/80 bg-card p-6 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md",
        className
      )}
      {...props}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-1">
          <p className="text-sm font-medium text-muted-foreground">{label}</p>
          <div className="font-heading text-3xl font-extrabold tracking-tight text-foreground">
            {value}
          </div>
        </div>
        {Icon && (
          <div className="size-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0 ring-1 ring-primary/20">
            <Icon className="size-5" aria-hidden="true" />
          </div>
        )}
      </div>

      {(description || trend) && (
        <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
          {trend && (
            <span
              className={cn(
                "font-semibold font-mono",
                trend.isPositive ? "text-emerald-500" : "text-amber-500"
              )}
            >
              {trend.value}
            </span>
          )}
          {description && <span>{description}</span>}
        </div>
      )}
    </Card>
  );
}
