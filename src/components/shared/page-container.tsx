import * as React from "react";
import { cn } from "@/lib/utils";

interface PageContainerProps extends React.ComponentProps<"div"> {
  size?: "default" | "sm" | "lg" | "full";
}

export function PageContainer({
  className,
  size = "default",
  children,
  ...props
}: PageContainerProps) {
  const sizeClasses = {
    sm: "max-w-4xl",
    default: "max-w-7xl",
    lg: "max-w-[1400px]",
    full: "max-w-full",
  }[size];

  return (
    <div
      className={cn(
        "w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12",
        sizeClasses,
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
