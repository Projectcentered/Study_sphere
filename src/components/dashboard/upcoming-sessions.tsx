import * as React from "react";
import Link from "next/link";
import { Calendar, Clock, RefreshCw, MessageSquare, BookOpen, ArrowRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AvatarInitials } from "@/components/shared/avatar-initials";
import { EmptyState } from "@/components/shared/empty-state";

export interface UpcomingSessionItem {
  id: string;
  requestId: string;
  peerName: string;
  peerInitials: string;
  topic: string;
  startsAt: string;
  repeatWeekly?: boolean;
}

interface UpcomingSessionsProps {
  sessions: UpcomingSessionItem[];
}

export function UpcomingSessions({ sessions }: UpcomingSessionsProps) {
  if (sessions.length === 0) {
    return (
      <Card className="p-6 rounded-2xl border-border/80 bg-card shadow-xs">
        <EmptyState
          icon={Calendar}
          title="No upcoming sessions"
          description="You don't have any study sessions scheduled yet. Connect with a study partner and plan your first weekly session!"
          action={
            <Link href="/chat">
              <Button size="sm" className="rounded-xl font-bold bg-primary hover:bg-primary-hover text-primary-foreground gap-1.5">
                <MessageSquare className="size-4" />
                Go to Chats
              </Button>
            </Link>
          }
          className="my-0 py-6 border-0 bg-transparent"
        />
      </Card>
    );
  }

  return (
    <Card className="p-6 rounded-2xl border-border/80 bg-card shadow-xs space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-heading font-bold text-lg text-foreground">
            Upcoming Sessions
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Your next 3 scheduled study meetups with partners.
          </p>
        </div>
        <Link href="/chat">
          <Button variant="ghost" size="sm" className="text-xs text-primary hover:text-primary-hover gap-1 h-8">
            View All
            <ArrowRight className="size-3" />
          </Button>
        </Link>
      </div>

      <div className="space-y-3">
        {sessions.map((sess) => {
          const date = new Date(sess.startsAt);
          const formattedDate = date.toLocaleDateString(undefined, {
            weekday: "short",
            month: "short",
            day: "numeric",
          });
          const formattedTime = date.toLocaleTimeString([], {
            hour: "numeric",
            minute: "2-digit",
          });

          return (
            <div
              key={sess.id}
              className="p-4 rounded-xl border border-border/70 bg-card/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-primary/40 transition-colors"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <AvatarInitials name={sess.peerName} size="md" />
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-heading font-bold text-sm text-foreground truncate">
                      {sess.peerName}
                    </h3>
                    <Badge
                      variant="secondary"
                      className="text-[10px] bg-primary/10 text-primary border-primary/20 py-0"
                    >
                      <BookOpen className="size-2.5 mr-1" />
                      {sess.topic}
                    </Badge>
                    {sess.repeatWeekly && (
                      <Badge variant="outline" className="text-[10px] font-mono gap-1 py-0">
                        <RefreshCw className="size-2.5" />
                        Weekly
                      </Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-3 text-xs text-muted-foreground font-mono mt-1">
                    <span className="flex items-center gap-1">
                      <Calendar className="size-3 text-primary" />
                      {formattedDate}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="size-3" />
                      {formattedTime}
                    </span>
                  </div>
                </div>
              </div>

              <Link href={`/chat/${sess.requestId}`} className="self-end sm:self-center shrink-0">
                <Button
                  size="sm"
                  variant="outline"
                  className="rounded-xl font-medium text-xs gap-1.5 h-8 border-border/80"
                >
                  <MessageSquare className="size-3.5" />
                  Chat
                </Button>
              </Link>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
