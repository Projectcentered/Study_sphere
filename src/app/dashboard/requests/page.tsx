"use client";

import * as React from "react";
import Link from "next/link";
import {
  Inbox,
  Send,
  CheckCircle,
  MessageSquare,
  Check,
  X,
  Users,
  Clock,
  BookOpen,
} from "lucide-react";
import { toast } from "sonner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AvatarInitials } from "@/components/shared/avatar-initials";
import { MatchBadge } from "@/components/shared/match-badge";
import { EmptyState } from "@/components/shared/empty-state";
import type { MatchBucket } from "@/types";

interface EnrichedRequest {
  _id: string;
  fromUserId: string;
  toUserId: string;
  topic: string;
  message: string;
  status: "pending" | "accepted" | "declined";
  matchScore: number;
  matchBucket: MatchBucket;
  createdAt: string;
  respondedAt?: string;
  otherUser: {
    id: string;
    name: string;
    institution?: string;
  };
}

export default function RequestsPage() {
  const [activeTab, setActiveTab] = React.useState<"received" | "sent" | "accepted">("received");
  const [requests, setRequests] = React.useState<EnrichedRequest[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [actionInProgress, setActionInProgress] = React.useState<string | null>(null);
  const [refreshKey, setRefreshKey] = React.useState(0);

  React.useEffect(() => {
    let ignore = false;

    fetch(`/api/requests?type=${activeTab}`)
      .then(async (res) => {
        if (!res.ok) throw new Error("Failed to load requests");
        return res.json();
      })
      .then((data) => {
        if (!ignore) {
          setRequests(data.requests || []);
          setIsLoading(false);
        }
      })
      .catch(() => {
        if (!ignore) {
          toast.error("Could not load study requests.");
          setIsLoading(false);
        }
      });

    return () => {
      ignore = true;
    };
  }, [activeTab, refreshKey]);

  const handleRespond = async (requestId: string, status: "accepted" | "declined") => {
    setActionInProgress(requestId);
    try {
      const res = await fetch(`/api/requests/${requestId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Failed to update request");
      }

      toast.success(
        status === "accepted"
          ? "Study request accepted! You can now start chatting."
          : "Study request declined."
      );
      // Refresh current tab
      setRefreshKey((k) => k + 1);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Action failed");
    } finally {
      setActionInProgress(null);
    }
  };

  return (
    <main className="min-h-[calc(100vh-4rem)] max-w-4xl mx-auto py-8 px-4 sm:px-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-heading font-bold text-foreground">
            Study Requests
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage your incoming and outgoing peer study invitations.
          </p>
        </div>
        <Link href="/peers">
          <Button variant="outline" size="sm" className="rounded-xl gap-1.5">
            <Users className="size-4" />
            Find More Peers
          </Button>
        </Link>
      </div>

      <Tabs
        value={activeTab}
        onValueChange={(val) => {
          setIsLoading(true);
          setActiveTab(val as "received" | "sent" | "accepted");
        }}
        className="w-full"
      >
        <TabsList className="grid w-full grid-cols-3 max-w-md mb-6 rounded-xl p-1 bg-muted/60">
          <TabsTrigger value="received" className="rounded-lg gap-1.5 font-medium text-xs sm:text-sm">
            <Inbox className="size-4" />
            Received
          </TabsTrigger>
          <TabsTrigger value="sent" className="rounded-lg gap-1.5 font-medium text-xs sm:text-sm">
            <Send className="size-4" />
            Sent
          </TabsTrigger>
          <TabsTrigger value="accepted" className="rounded-lg gap-1.5 font-medium text-xs sm:text-sm">
            <CheckCircle className="size-4" />
            Accepted
          </TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="mt-0">
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="p-5 rounded-2xl border border-border bg-card/60 animate-pulse space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="size-10 rounded-full bg-muted" />
                    <div className="space-y-1.5">
                      <div className="h-4 w-32 bg-muted rounded" />
                      <div className="h-3 w-48 bg-muted/70 rounded" />
                    </div>
                  </div>
                  <div className="h-10 bg-muted/40 rounded-xl" />
                </div>
              ))}
            </div>
          ) : requests.length === 0 ? (
            <EmptyState
              icon={activeTab === "received" ? Inbox : activeTab === "sent" ? Send : CheckCircle}
              title={
                activeTab === "received"
                  ? "No received requests"
                  : activeTab === "sent"
                  ? "No sent requests"
                  : "No accepted requests yet"
              }
              description={
                activeTab === "received"
                  ? "When peers invite you to study their shared topic, you will see their invitations here."
                  : activeTab === "sent"
                  ? "You haven't sent any study requests yet. Browse peers and find a study partner!"
                  : "Once an invitation is accepted, it moves here and unlocks direct chat messaging."
              }
              action={
                <Link href="/peers">
                  <Button className="rounded-xl font-bold bg-primary hover:bg-primary-hover text-primary-foreground">
                    Browse Matching Peers
                  </Button>
                </Link>
              }
            />
          ) : (
            <div className="space-y-3">
              {requests.map((req) => (
                <Card
                  key={req._id}
                  className="p-5 rounded-2xl border-border/80 bg-card hover:border-primary/30 transition-all shadow-xs"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div className="flex items-start gap-3.5 min-w-0">
                      <AvatarInitials name={req.otherUser.name} size="md" />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <h2 className="font-heading font-bold text-base text-foreground">
                            {req.otherUser.name}
                          </h2>
                          {req.otherUser.institution && (
                            <span className="text-xs text-muted-foreground truncate">
                              • {req.otherUser.institution}
                            </span>
                          )}
                          <MatchBadge score={req.matchScore} bucket={req.matchBucket} />
                        </div>

                        <div className="flex items-center gap-2 text-xs text-muted-foreground mb-2">
                          <Badge
                            variant="secondary"
                            className="bg-primary/10 text-primary border-primary/20 text-[11px] gap-1"
                          >
                            <BookOpen className="size-3" />
                            {req.topic}
                          </Badge>
                          <span className="flex items-center gap-1 font-mono">
                            <Clock className="size-3" />
                            {new Date(req.createdAt).toLocaleDateString([], {
                              month: "short",
                              day: "numeric",
                            })}
                          </span>
                        </div>

                        {req.message && (
                          <div className="p-3 rounded-xl bg-muted/40 border border-border/60 text-sm text-foreground/90 font-sans leading-relaxed">
                            <p className="whitespace-pre-wrap break-words">{req.message}</p>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center sm:flex-col gap-2 shrink-0 self-end sm:self-center">
                      {activeTab === "received" && req.status === "pending" && (
                        <div className="flex items-center gap-2">
                          <Button
                            size="sm"
                            disabled={actionInProgress === req._id}
                            onClick={() => handleRespond(req._id, "accepted")}
                            className="rounded-xl font-bold bg-primary hover:bg-primary-hover text-primary-foreground gap-1.5"
                          >
                            <Check className="size-4" />
                            Accept
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={actionInProgress === req._id}
                            onClick={() => handleRespond(req._id, "declined")}
                            className="rounded-xl border-border/80 text-muted-foreground hover:text-destructive hover:border-destructive/40"
                          >
                            <X className="size-4" />
                            Decline
                          </Button>
                        </div>
                      )}

                      {activeTab === "accepted" && (
                        <Link href={`/chat/${req._id}`}>
                          <Button
                            size="sm"
                            className="rounded-xl font-bold bg-primary hover:bg-primary-hover text-primary-foreground gap-1.5"
                          >
                            <MessageSquare className="size-4" />
                            Open Chat
                          </Button>
                        </Link>
                      )}

                      {activeTab === "sent" && (
                        <Badge variant="outline" className="text-amber-500 border-amber-500/30 text-xs">
                          Pending response
                        </Badge>
                      )}
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </main>
  );
}
