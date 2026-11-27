import * as React from "react";
import { cn } from "@/lib/utils";

interface TopicChipProps extends React.ComponentProps<"span"> {
  topic: string;
  level?: "beginner" | "intermediate" | "advanced";
  daysStudying?: number;
  onRemove?: () => void;
}

export function TopicChip({
  topic,
  level,
  daysStudying,
  onRemove,
  className,
  ...props
}: TopicChipProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs sm:text-sm font-medium bg-secondary text-secondary-foreground border border-border/80 transition-colors shadow-2xs",
        className
      )}
      {...props}
    >
      <span className="font-semibold">{topic}</span>
      {level && (
        <span className="text-[11px] text-muted-foreground uppercase tracking-wider font-mono">
          • {level}
        </span>
      )}
      {typeof daysStudying === "number" && (
        <span className="text-[11px] text-primary font-mono">
          ({daysStudying}d)
        </span>
      )}
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          className="ml-1 text-muted-foreground hover:text-foreground rounded-full p-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label={`Remove topic ${topic}`}
        >
          ×
        </button>
      )}
    </span>
  );
}
