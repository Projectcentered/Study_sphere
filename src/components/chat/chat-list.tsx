"use client";

import * as React from "react";
import Link from "next/link";
import { MessageSquare, Users, Clock, BookOpen, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AvatarInitials } from "@/components/shared/avatar-initials";
import { EmptyState } from "@/components/shared/empty-state";
import { usePolling } from "@/hooks/use-polling";

interface ChatSummary {
  requestId: string;
  topic: string;
  peer: {
    id: string;
    name: string;
    institution?: string;
    initials: string;
    image?: string | null;
  };
  lastMessage: {
    text: string;
    createdAt: string;
    senderId: string;
  } | null;
  updatedAt: string;
}

function formatChatTime(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const isToday = date.toDateString() === now.toDateString();
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const isYesterday = date.toDateString() === yesterday.toDateString();

  if (isToday) {
    return date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  }
  if (isYesterday) {
    return "Yesterday";
  }
  return date.toLocaleDateString([], { month: "short", day: "numeric" });
}

export function ChatList() {
  const [chats, setChats] = React.useState<ChatSummary[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const [retryTrigger, setRetryTrigger] = React.useState(0);

  const pollChats = React.useCallback(async () => {
    try {
      const res = await fetch("/api/chats");
      if (!res.ok) throw new Error("Failed to load conversations");
      const data = await res.json();
      setChats(data.chats || []);
      setError(null);
    } catch (err: unknown) {
      throw err;
    }
  }, []);

  React.useEffect(() => {
    let ignore = false;
    fetch("/api/chats")
      .then(async (res) => {
        if (!res.ok) throw new Error("Failed to load conversations");
        return res.json();
      })
      .then((data) => {
        if (!ignore) {
          setChats(data.chats || []);
          setError(null);
          setIsLoading(false);
        }
      })
      .catch((err: unknown) => {
        if (!ignore) {
          setError(err instanceof Error ? err.message : "Failed to load chats");
          setIsLoading(false);
        }
      });

    return () => {
      ignore = true;
    };
  }, [retryTrigger]);

  // Poll for updates every 4s when visible
  usePolling({
    interval: 4000,
    onPoll: pollChats,
  });

  if (isLoading && chats.length === 0) {
    return (
      <div className="space-y-4 max-w-3xl mx-auto py-8">
        <div className="space-y-2">
          <div className="h-8 w-48 bg-muted animate-pulse rounded-lg" />
          <div className="h-4 w-72 bg-muted/60 animate-pulse rounded-md" />
        </div>
        <div className="space-y-3 pt-4">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="p-4 rounded-2xl border border-border bg-card/60 animate-pulse flex items-center gap-4"
            >
              <div className="size-12 rounded-full bg-muted" />
              <div className="flex-1 space-y-2">
                <div className="h-4 w-36 bg-muted rounded" />
                <div className="h-3 w-64 bg-muted/70 rounded" />
              </div>
              <div className="h-3 w-16 bg-muted/50 rounded" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error && chats.length === 0) {
    return (
      <div className="max-w-3xl mx-auto py-12 text-center">
        <EmptyState
          icon={MessageSquare}
          title="Could not load conversations"
          description={error}
          action={
            <Button
              onClick={() => {
                setIsLoading(true);
                setRetryTrigger((prev) => prev + 1);
              }}
              className="rounded-xl font-bold bg-primary hover:bg-primary-hover text-primary-foreground"
            >
              Retry
            </Button>
          }
        />
      </div>
    );
  }

  if (chats.length === 0) {
    return (
      <div className="max-w-3xl mx-auto py-12">
        <EmptyState
          icon={MessageSquare}
          title="No study conversations yet"
          description="When you or a study peer accepts a study request, your conversation will appear here so you can coordinate study sessions."
          action={
            <Link href="/peers">
              <Button className="rounded-xl font-bold bg-primary hover:bg-primary-hover text-primary-foreground gap-2">
                <Users className="size-4" />
                Find Study Peers
              </Button>
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto py-8 px-4 sm:px-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-heading font-bold text-foreground">
            Study Chats
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Real-time coordinate with your accepted study partners.
          </p>
        </div>
        <Link href="/peers">
          <Button
            variant="outline"
            size="sm"
            className="rounded-xl font-medium border-border/80 hover:bg-muted gap-1.5"
          >
            <Users className="size-3.5" />
            Find Peers
          </Button>
        </Link>
      </div>

      <div className="space-y-3">
        {chats.map((chat) => (
          <Link
            key={chat.requestId}
            href={`/chat/${chat.requestId}`}
            className="block group"
          >
            <Card className="p-4 sm:p-5 rounded-2xl border-border/80 bg-card/80 hover:bg-card hover:border-primary/40 hover:-translate-y-0.5 transition-all shadow-xs group-hover:shadow-md">
              <div className="flex items-center gap-4">
                <AvatarInitials
                  name={chat.peer.name}
                  size="md"
                  className="ring-2 ring-border/60 group-hover:ring-primary/40 transition-all"
                />

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <div className="flex items-center gap-2 truncate">
                      <h2 className="font-heading font-bold text-foreground text-base truncate group-hover:text-primary transition-colors">
                        {chat.peer.name}
                      </h2>
                      {chat.peer.institution && (
                        <span className="text-xs text-muted-foreground hidden sm:inline truncate">
                          • {chat.peer.institution}
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-muted-foreground font-mono shrink-0 flex items-center gap-1">
                      <Clock className="size-3" />
                      {formatChatTime(chat.updatedAt)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm text-muted-foreground truncate font-sans">
                      {chat.lastMessage
                        ? chat.lastMessage.text
                        : "No messages yet. Say hello and introduce yourself!"}
                    </p>
                    <Badge
                      variant="secondary"
                      className="shrink-0 text-[11px] font-medium bg-primary/10 text-primary border-primary/20 flex items-center gap-1"
                    >
                      <BookOpen className="size-3" />
                      {chat.topic}
                    </Badge>
                  </div>
                </div>

                <ChevronRight className="size-5 text-muted-foreground/60 group-hover:text-primary transition-colors shrink-0 hidden sm:block" />
              </div>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
