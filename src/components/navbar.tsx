"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Menu,
  Users,
  LayoutDashboard,
  ArrowRight,
  LogOut,
  Shield,
  BookOpen,
  MessageSquare,
  Settings,
} from "lucide-react";
import { toast } from "sonner";
import { useSession, signOut } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { AvatarInitials } from "@/components/shared/avatar-initials";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/peers", label: "Find Peers", icon: Users },
  { href: "/chat", label: "Chat", icon: MessageSquare },
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [isOpen, setIsOpen] = React.useState(false);

  const { data: session, isPending } = useSession();
  const user = session?.user;
  const userRole = (user as unknown as { role?: string })?.role || "student";

  async function handleSignOut() {
    try {
      await signOut();
      toast.success("Signed out successfully.");
      router.push("/sign-in");
    } catch {
      toast.error("Failed to sign out.");
    }
  }

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/80 bg-background/80 backdrop-blur-md transition-colors">
      <div className="max-w-7xl mx-auto flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand logo & Desktop Links */}
        <div className="flex items-center gap-8">
          <Logo />

          <nav
            className="hidden md:flex items-center gap-1"
            aria-label="Main navigation"
          >
            {NAV_LINKS.map((link) => {
              const isActive =
                pathname === link.href || pathname?.startsWith(`${link.href}/`);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "px-3.5 py-2 rounded-lg text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    isActive
                      ? "text-primary bg-primary/10 font-semibold"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted"
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Right side controls: ThemeToggle + User Auth State */}
        <div className="hidden md:flex items-center gap-3">
          <ThemeToggle />

          {isPending ? (
            <div className="size-9 rounded-full bg-muted animate-pulse" />
          ) : user ? (
            /* Signed in User Dropdown Menu */
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <button
                    type="button"
                    aria-label="User account menu"
                    className="flex items-center gap-2 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring p-0.5"
                  >
                    <AvatarInitials
                      name={user.name || user.email || "Student"}
                      size="sm"
                    />
                  </button>
                }
              />
              <DropdownMenuContent
                align="end"
                className="w-56 p-2 rounded-2xl border-border/80 bg-card shadow-xl"
              >
                <div className="px-2 py-1.5 mb-1 space-y-0.5">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-bold text-foreground truncate">
                      {user.name || "Student"}
                    </p>
                    <Badge
                      variant="outline"
                      className="text-[10px] font-mono capitalize border-primary/40 text-primary px-1.5 py-0"
                    >
                      {userRole}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground truncate font-mono">
                    {user.email}
                  </p>
                </div>

                <DropdownMenuSeparator className="my-1 border-border/60" />

                <DropdownMenuItem className="p-0">
                  <Link
                    href="/dashboard"
                    className="flex items-center gap-2.5 w-full px-2.5 py-2 rounded-lg text-sm hover:bg-muted font-medium transition-colors cursor-pointer"
                  >
                    <LayoutDashboard className="size-4 text-muted-foreground" />
                    Dashboard
                  </Link>
                </DropdownMenuItem>

                <DropdownMenuItem className="p-0">
                  <Link
                    href="/peers"
                    className="flex items-center gap-2.5 w-full px-2.5 py-2 rounded-lg text-sm hover:bg-muted font-medium transition-colors cursor-pointer"
                  >
                    <Users className="size-4 text-muted-foreground" />
                    Find Peers
                  </Link>
                </DropdownMenuItem>

                <DropdownMenuItem className="p-0">
                  <Link
                    href="/chat"
                    className="flex items-center gap-2.5 w-full px-2.5 py-2 rounded-lg text-sm hover:bg-muted font-medium transition-colors cursor-pointer"
                  >
                    <MessageSquare className="size-4 text-muted-foreground" />
                    Study Chats
                  </Link>
                </DropdownMenuItem>

                <DropdownMenuItem className="p-0">
                  <Link
                    href="/dashboard/profile"
                    className="flex items-center gap-2.5 w-full px-2.5 py-2 rounded-lg text-sm hover:bg-muted font-medium transition-colors cursor-pointer"
                  >
                    <BookOpen className="size-4 text-muted-foreground" />
                    Study Profile
                  </Link>
                </DropdownMenuItem>

                <DropdownMenuItem className="p-0">
                  <Link
                    href="/dashboard/settings"
                    className="flex items-center gap-2.5 w-full px-2.5 py-2 rounded-lg text-sm hover:bg-muted font-medium transition-colors cursor-pointer"
                  >
                    <Settings className="size-4 text-muted-foreground" />
                    Account Settings
                  </Link>
                </DropdownMenuItem>

                {userRole === "admin" && (
                  <DropdownMenuItem className="p-0">
                    <Link
                      href="/admin"
                      className="flex items-center gap-2.5 w-full px-2.5 py-2 rounded-lg text-sm hover:bg-muted font-medium transition-colors cursor-pointer text-amber-500"
                    >
                      <Shield className="size-4" />
                      Admin Reports
                    </Link>
                  </DropdownMenuItem>
                )}

                <DropdownMenuSeparator className="my-1 border-border/60" />

                <DropdownMenuItem className="p-0">
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="flex items-center gap-2.5 w-full px-2.5 py-2 rounded-lg text-sm text-destructive hover:bg-destructive/10 font-medium transition-colors cursor-pointer"
                  >
                    <LogOut className="size-4" />
                    Sign Out
                  </button>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            /* Signed out State */
            <div className="flex items-center gap-2">
              <Link href="/sign-in">
                <Button variant="ghost" size="sm">
                  Sign In
                </Button>
              </Link>
              <Link href="/sign-up">
                <Button size="sm" className="primary-glow">
                  Get Started
                  <ArrowRight className="size-4 ml-1" />
                </Button>
              </Link>
            </div>
          )}
        </div>

        {/* Mobile menu trigger */}
        <div className="flex md:hidden items-center gap-2">
          <ThemeToggle />
          <Sheet open={isOpen} onOpenChange={setIsOpen}>
            <SheetTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Open main navigation menu"
                  className="min-h-[44px] min-w-[44px]"
                >
                  <Menu className="size-5" />
                </Button>
              }
            />
            <SheetContent
              side="right"
              className="w-[85vw] max-w-xs flex flex-col justify-between p-6"
            >
              <div className="flex flex-col gap-6">
                <SheetHeader className="text-left pb-2 border-b border-border/60">
                  <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
                  <Logo />
                </SheetHeader>

                {/* Signed In User Profile in Mobile */}
                {user && (
                  <div className="flex items-center gap-3 p-3 rounded-xl bg-card border border-border/80">
                    <AvatarInitials
                      name={user.name || user.email || "Student"}
                      size="sm"
                    />
                    <div className="space-y-0.5 truncate">
                      <p className="text-sm font-bold truncate">
                        {user.name || "Student"}
                      </p>
                      <p className="text-xs text-muted-foreground truncate font-mono">
                        {user.email}
                      </p>
                    </div>
                  </div>
                )}

                <nav
                  className="flex flex-col gap-1.5"
                  aria-label="Mobile navigation"
                >
                  {NAV_LINKS.map((link) => {
                    const Icon = link.icon;
                    const isActive =
                      pathname === link.href ||
                      pathname?.startsWith(`${link.href}/`);
                    return (
                      <Link
                        key={link.href}
                        href={link.href}
                        onClick={() => setIsOpen(false)}
                        className={cn(
                          "flex items-center gap-3 px-3.5 py-3 rounded-xl text-base font-medium min-h-[44px] transition-colors",
                          isActive
                            ? "text-primary bg-primary/10 font-semibold"
                            : "text-muted-foreground hover:text-foreground hover:bg-muted"
                        )}
                      >
                        <Icon className="size-5" />
                        {link.label}
                      </Link>
                    );
                  })}
                  {user && (
                    <Link
                      href="/dashboard/profile"
                      onClick={() => setIsOpen(false)}
                      className={cn(
                        "flex items-center gap-3 px-3.5 py-3 rounded-xl text-base font-medium min-h-[44px] transition-colors",
                        pathname === "/dashboard/profile"
                          ? "text-primary bg-primary/10 font-semibold"
                          : "text-muted-foreground hover:text-foreground hover:bg-muted"
                      )}
                    >
                      <BookOpen className="size-5" />
                      Study Profile
                    </Link>
                  )}
                </nav>
              </div>

              {/* Mobile Auth CTAs */}
              <div className="flex flex-col gap-2.5 pt-6 border-t border-border/60">
                {user ? (
                  <Button
                    variant="outline"
                    onClick={() => {
                      setIsOpen(false);
                      handleSignOut();
                    }}
                    className="w-full min-h-[44px] text-destructive border-destructive/30 hover:bg-destructive/10"
                  >
                    <LogOut className="size-4 mr-2" />
                    Sign Out
                  </Button>
                ) : (
                  <>
                    <Link href="/sign-in" onClick={() => setIsOpen(false)}>
                      <Button variant="outline" className="w-full min-h-[44px]">
                        Sign In
                      </Button>
                    </Link>
                    <Link href="/sign-up" onClick={() => setIsOpen(false)}>
                      <Button className="w-full min-h-[44px] primary-glow">
                        Get Started
                        <ArrowRight className="size-4 ml-1" />
                      </Button>
                    </Link>
                  </>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
