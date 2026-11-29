"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Users, Inbox, MessageSquare, User } from "lucide-react";
import { useSession } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

export function MobileNav() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [hasPendingRequests, setHasPendingRequests] = React.useState(false);

  // Poll for pending requests count to show dot
  React.useEffect(() => {
    if (!session?.user) return;

    let ignore = false;
    const checkPending = async () => {
      try {
        const res = await fetch("/api/requests?type=received");
        if (res.ok) {
          const data = await res.json();
          if (!ignore) {
            setHasPendingRequests(Array.isArray(data.requests) && data.requests.length > 0);
          }
        }
      } catch {
        // silent fallback
      }
    };

    checkPending();
    const interval = setInterval(checkPending, 15000);

    return () => {
      ignore = true;
      clearInterval(interval);
    };
  }, [session?.user]);

  // Don't show mobile nav if user is not signed in
  if (!session?.user) {
    return null;
  }

  // Also hide on onboarding
  if (pathname === "/onboarding") {
    return null;
  }

  const navItems = [
    {
      href: "/peers",
      label: "Find",
      icon: Users,
      isActive: pathname === "/peers" || pathname.startsWith("/peers/"),
    },
    {
      href: "/dashboard/requests",
      label: "Requests",
      icon: Inbox,
      isActive: pathname === "/dashboard/requests",
      showDot: hasPendingRequests,
    },
    {
      href: "/chat",
      label: "Chat",
      icon: MessageSquare,
      isActive: pathname === "/chat" || pathname.startsWith("/chat/"),
    },
    {
      href: "/dashboard/profile",
      label: "Profile",
      icon: User,
      isActive: pathname === "/dashboard/profile" || pathname === "/dashboard/settings",
    },
  ];

  return (
    <nav
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-16 bg-card/90 backdrop-blur-md border-t border-border/80 px-2 flex items-center justify-around shadow-lg"
      aria-label="Mobile navigation"
    >
      {navItems.map((item) => {
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex flex-col items-center justify-center flex-1 h-full py-1 text-[11px] font-medium transition-colors relative",
              item.isActive
                ? "text-primary font-bold"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <div className="relative">
              <Icon className="size-5 mb-0.5" />
              {item.showDot && (
                <span
                  className="absolute -top-0.5 -right-0.5 size-2 bg-primary rounded-full ring-2 ring-background animate-pulse"
                  aria-label="Unread notification"
                />
              )}
            </div>
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
