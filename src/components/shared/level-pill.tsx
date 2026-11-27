import * as React from "react";
import { cn } from "@/lib/utils";
import type { SkillLevel } from "@/lib/constants";

interface LevelPillProps extends React.ComponentProps<"span"> {
  level: SkillLevel;
  size?: "sm" | "md";
}

export function LevelPill({
  level,
  size = "md",
  className,
  ...props
}: LevelPillProps) {
  const styles = {
    beginner:
      "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/25",
    intermediate:
      "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/25",
    advanced:
      "bg-primary/10 text-primary border-primary/30",
  }[level] || "bg-secondary text-secondary-foreground border-border";

  const sizeClasses = {
    sm: "px-2 py-0.5 text-[11px]",
    md: "px-2.5 py-1 text-xs font-semibold",
  }[size];

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-lg border uppercase tracking-wider font-mono transition-colors",
        styles,
        sizeClasses,
        className
      )}
      {...props}
    >
      {level}
    </span>
  );
}
