import * as React from "react";
import { Sparkles, CheckCircle2, Target, Compass } from "lucide-react";
import { cn } from "@/lib/utils";
import type { MatchBucket } from "@/types";

interface MatchBadgeProps extends React.ComponentProps<"span"> {
  bucket: MatchBucket;
  score?: number;
  size?: "sm" | "md";
}

export function MatchBadge({
  bucket,
  score,
  size = "md",
  className,
  ...props
}: MatchBadgeProps) {
  const config = {
    "Great Match": {
      label: "Great Match",
      icon: Sparkles,
      classes:
        "bg-emerald-500/15 text-emerald-400 border-emerald-500/30 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-700/40",
    },
    "Good Match": {
      label: "Good Match",
      icon: CheckCircle2,
      classes:
        "bg-sky-500/15 text-sky-400 border-sky-500/30 dark:bg-sky-950/40 dark:text-sky-300 dark:border-sky-700/40",
    },
    "Fair Match": {
      label: "Fair Match",
      icon: Target,
      classes:
        "bg-amber-500/15 text-amber-500 border-amber-500/30 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-700/40",
    },
    "Low Match": {
      label: "Low Match",
      icon: Compass,
      classes:
        "bg-zinc-500/15 text-zinc-600 border-zinc-500/30 dark:bg-zinc-800/40 dark:text-zinc-400 dark:border-zinc-700/40",
    },
  }[bucket] || {
    label: bucket,
    icon: Compass,
    classes: "bg-zinc-500/15 text-zinc-400 border-zinc-500/30",
  };

  const Icon = config.icon;

  const sizeStyles = {
    sm: "px-2.5 py-0.5 text-xs gap-1.5",
    md: "px-3 py-1 text-xs sm:text-sm gap-2 font-medium",
  }[size];

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border font-semibold select-none transition-colors",
        config.classes,
        sizeStyles,
        className
      )}
      {...props}
    >
      <Icon className={size === "sm" ? "size-3.5 shrink-0" : "size-4 shrink-0"} aria-hidden="true" />
      <span>{config.label}</span>
      {typeof score === "number" && (
        <span className="font-mono opacity-85 ml-0.5 font-bold">
          {score}%
        </span>
      )}
    </span>
  );
}
