import Link from "next/link";
import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
  size?: "sm" | "md" | "lg";
  showWordmark?: boolean;
}

export function Logo({
  className,
  size = "md",
  showWordmark = true,
}: LogoProps) {
  const markDimensions = {
    sm: "w-6 h-6",
    md: "w-8 h-8",
    lg: "w-10 h-10",
  }[size];

  const textSizes = {
    sm: "text-lg",
    md: "text-xl",
    lg: "text-2xl",
  }[size];

  return (
    <Link
      href="/"
      className={cn(
        "inline-flex items-center gap-2.5 font-bold tracking-tight select-none group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-lg px-1 py-0.5",
        className
      )}
      aria-label="StudySphere home"
    >
      {/* Original SVG mark: two overlapping study circles forming a partnership focal point */}
      <svg
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={cn(markDimensions, "shrink-0 transition-transform duration-200 group-hover:scale-105")}
        aria-hidden="true"
      >
        {/* Left student sphere */}
        <circle
          cx="12"
          cy="16"
          r="9"
          className="fill-primary"
          fillOpacity="0.9"
        />
        {/* Right student sphere with blend */}
        <circle
          cx="20"
          cy="16"
          r="9"
          className="fill-foreground"
          fillOpacity="0.25"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeOpacity="0.4"
        />
        {/* Partnership union accent dot */}
        <circle
          cx="16"
          cy="16"
          r="3"
          className="fill-background"
        />
        <circle
          cx="16"
          cy="16"
          r="1.8"
          className="fill-primary"
        />
      </svg>

      {showWordmark && (
        <span className={cn(textSizes, "font-heading font-extrabold tracking-tight text-foreground")}>
          Study<span className="text-primary">Sphere</span>
        </span>
      )}
    </Link>
  );
}
