"use client";

import * as React from "react";
import Link from "next/link";
import { Ban, ShieldCheck, ArrowLeft, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { AvatarInitials } from "@/components/shared/avatar-initials";
import { EmptyState } from "@/components/shared/empty-state";

interface BlockedItem {
  _id: string;
  blockedId: string;
  blockedUser: {
    id: string;
    name: string;
    email?: string;
  };
  createdAt: string;
}

export default function BlockedUsersPage() {
  const [blockedUsers, setBlockedUsers] = React.useState<BlockedItem[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [unblockingId, setUnblockingId] = React.useState<string | null>(null);

  React.useEffect(() => {
    let ignore = false;
    fetch("/api/blocks")
      .then(async (res) => {
        if (!res.ok) throw new Error("Failed to load blocked users");
        return res.json();
      })
      .then((data) => {
        if (!ignore) {
          setBlockedUsers(data.blocks || []);
          setIsLoading(false);
        }
      })
      .catch(() => {
        if (!ignore) {
          setIsLoading(false);
        }
      });

    return () => {
      ignore = true;
    };
  }, []);

  const handleUnblock = async (blockedId: string, name: string) => {
    setUnblockingId(blockedId);
    try {
      const res = await fetch(`/api/blocks?blockedId=${encodeURIComponent(blockedId)}`, {
        method: "DELETE",
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to unblock user");
      }

      toast.success(`${name} has been unblocked.`);
      setBlockedUsers((prev) => prev.filter((b) => b.blockedId !== blockedId));
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to unblock");
    } finally {
      setUnblockingId(null);
    }
  };

  return (
    <main className="min-h-[calc(100vh-4rem)] max-w-4xl mx-auto py-8 px-4 sm:px-6">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/dashboard">
          <Button
            variant="ghost"
            size="icon"
            className="rounded-xl size-9 text-muted-foreground hover:text-foreground"
            aria-label="Back to dashboard"
          >
            <ArrowLeft className="size-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl sm:text-3xl font-heading font-bold text-foreground">
            Blocked Users
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Manage members you have blocked from messaging or matching with you.
          </p>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="p-4 rounded-2xl border border-border bg-card/60 animate-pulse flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <div className="size-11 rounded-full bg-muted" />
                <div className="space-y-1.5">
                  <div className="h-4 w-32 bg-muted rounded" />
                  <div className="h-3 w-24 bg-muted/60 rounded" />
                </div>
              </div>
              <div className="h-9 w-24 bg-muted rounded-xl" />
            </div>
          ))}
        </div>
      ) : blockedUsers.length === 0 ? (
        <EmptyState
          icon={ShieldCheck}
          title="No blocked users"
          description="You haven't blocked anyone. If you ever encounter harassment or spam, you can block peers directly from their profile or chat."
          action={
            <Link href="/peers">
              <Button className="rounded-xl font-bold bg-primary hover:bg-primary-hover text-primary-foreground">
                Browse Study Peers
              </Button>
            </Link>
          }
        />
      ) : (
        <div className="space-y-3">
          {blockedUsers.map((item) => (
            <Card
              key={item._id || item.blockedId}
              className="p-4 sm:p-5 rounded-2xl border-border/80 bg-card flex items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <AvatarInitials name={item.blockedUser.name} size="md" />
                <div className="min-w-0">
                  <h2 className="font-heading font-bold text-foreground text-sm sm:text-base truncate">
                    {item.blockedUser.name}
                  </h2>
                  <p className="text-xs text-muted-foreground font-mono mt-0.5">
                    Blocked on {new Date(item.createdAt).toLocaleDateString([], {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </p>
                </div>
              </div>

              <Button
                variant="outline"
                size="sm"
                disabled={unblockingId === item.blockedId}
                onClick={() => handleUnblock(item.blockedId, item.blockedUser.name)}
                className="rounded-xl font-semibold border-border/80 hover:bg-muted text-xs sm:text-sm shrink-0"
              >
                {unblockingId === item.blockedId ? (
                  <Loader2 className="size-4 animate-spin mr-1.5" />
                ) : (
                  <Ban className="size-3.5 mr-1.5 text-muted-foreground" />
                )}
                Unblock
              </Button>
            </Card>
          ))}
        </div>
      )}
    </main>
  );
}
