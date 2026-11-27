import * as React from "react";
import { cn } from "@/lib/utils";

interface AvatarInitialsProps extends React.ComponentProps<"div"> {
  name: string;
  size?: "sm" | "md" | "lg" | "xl";
}

export function AvatarInitials({
  name,
  size = "md",
  className,
  ...props
}: AvatarInitialsProps) {
  // Compute initials (up to 2 letters)
  const cleanName = (name || "Learner").trim();
  const parts = cleanName.split(/\s+/).filter(Boolean);
  const initials =
    parts.length > 1
      ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
      : cleanName.slice(0, 2).toUpperCase();

  const sizeMap = {
    sm: "size-8 text-xs",
    md: "size-11 text-sm",
    lg: "size-14 text-lg",
    xl: "size-20 text-2xl",
  }[size];

  return (
    <div
      className={cn(
        "relative inline-flex items-center justify-center rounded-full font-heading font-bold select-none shrink-0 bg-primary/15 text-primary border-2 border-primary/30 ring-1 ring-border shadow-xs",
        sizeMap,
        className
      )}
      aria-label={cleanName}
      {...props}
    >
      <span aria-hidden="true">{initials}</span>
    </div>
  );
}
