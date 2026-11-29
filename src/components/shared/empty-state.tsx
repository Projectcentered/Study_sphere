import * as React from "react";
import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface EmptyStateProps extends React.ComponentProps<"div"> {
  icon: LucideIcon;
  title: string;
  text?: string;
  description?: string;
  action?: React.ReactNode;
}

export function EmptyState({
  icon: Icon,
  title,
  text,
  description,
  action,
  className,
  ...props
}: EmptyStateProps) {
  const content = text || description || "";
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center text-center p-8 sm:p-12 rounded-2xl border border-dashed border-border/90 bg-card/40 my-4",
        className
      )}
      {...props}
    >
      <div className="size-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-4 ring-1 ring-primary/20">
        <Icon className="size-7" aria-hidden="true" />
      </div>
      <h3 className="font-heading text-lg font-bold text-foreground mb-1.5">
        {title}
      </h3>
      <p className="text-sm text-muted-foreground max-w-sm mb-6 leading-relaxed">
        {content}
      </p>
      {action && <div>{action}</div>}
    </div>
  );
}
