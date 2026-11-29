"use client";

import * as React from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { Clock, Calendar, ArrowRight, Building2, MoreVertical, Flag, Ban } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { AvatarInitials } from "@/components/shared/avatar-initials";
import { MatchBadge } from "@/components/shared/match-badge";
import { TopicChip } from "@/components/shared/topic-chip";
import { LevelPill } from "@/components/shared/level-pill";
import { ReportDialog } from "@/components/safety/report-dialog";
import { BlockDialog } from "@/components/safety/block-dialog";
import { formatAvailabilitySummary } from "@/lib/format-availability";
import type { Profile, MatchResult } from "@/types";

export interface PeerItemData {
  profile: Profile;
  user: {
    id: string;
    name: string;
    isDemo?: boolean;
  };
  match: MatchResult;
}

interface PeerCardProps {
  peer: PeerItemData;
  index?: number;
}

export function PeerCard({ peer, index = 0 }: PeerCardProps) {
  const prefersReduced = useReducedMotion();
  const { user, profile, match } = peer;
  const [reportOpen, setReportOpen] = React.useState(false);
  const [blockOpen, setBlockOpen] = React.useState(false);
  const [isBlocked, setIsBlocked] = React.useState(false);

  if (isBlocked) {
    return null;
  }

  // Find the best shared topic item to show level & days studying
  const bestTopicName = match.breakdown.bestSharedTopic || profile.topics?.[0]?.topic;
  const bestTopicItem = profile.topics?.find(
    (t) => t.topic.toLowerCase().trim() === (bestTopicName || "").toLowerCase().trim()
  ) || profile.topics?.[0];

  const daysStudying = match.breakdown.daysDifference !== undefined
    ? Math.max(0, match.breakdown.daysDifference)
    : 0;

  const availabilityText = formatAvailabilitySummary(profile.availability);

  // Subtle entrance animation with stagger
  const cardVariants = {
    hidden: { opacity: 0, y: prefersReduced ? 0 : 12 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.25,
        delay: prefersReduced ? 0 : Math.min(index * 0.05, 0.3),
        ease: "easeOut" as const,
      },
    },
  };

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={cardVariants}
      whileHover={prefersReduced ? undefined : { y: -2 }}
      transition={{ duration: 0.15, ease: "easeOut" }}
      className="h-full"
    >
      <Card className="h-full rounded-2xl border-border/70 bg-card p-6 shadow-sm hover:border-primary/40 hover:shadow-md transition-colors flex flex-col justify-between">
        <CardContent className="p-0 space-y-4">
          {/* Header row: User Avatar + Name/Institution + MatchBadge */}
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <AvatarInitials name={user.name} size="md" className="shrink-0" />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <h3 className="font-heading font-bold text-base text-foreground truncate">
                    {user.name}
                  </h3>
                  {(user.isDemo || profile.isDemo) && (
                    <span className="shrink-0 rounded-full border border-amber-500/30 bg-amber-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-amber-600 dark:text-amber-400">
                      Demo
                    </span>
                  )}
                </div>
                {profile.institution ? (
                  <p className="text-xs text-muted-foreground truncate flex items-center gap-1 mt-0.5">
                    <Building2 className="w-3 h-3 shrink-0 text-muted-foreground/70" />
                    <span className="truncate">{profile.institution}</span>
                  </p>
                ) : (
                  <p className="text-xs text-muted-foreground truncate mt-0.5">
                    College Learner
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <MatchBadge score={match.score} bucket={match.bucket} size="sm" />
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-7 rounded-lg text-muted-foreground hover:text-foreground"
                      aria-label="Peer options"
                    >
                      <MoreVertical className="size-3.5" />
                    </Button>
                  }
                />
                <DropdownMenuContent align="end" className="w-40 rounded-xl p-1">
                  <DropdownMenuItem
                    onClick={() => setReportOpen(true)}
                    className="gap-2 text-xs cursor-pointer"
                  >
                    <Flag className="size-3.5 text-amber-500" />
                    Report Peer
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => setBlockOpen(true)}
                    className="gap-2 text-xs text-destructive focus:text-destructive cursor-pointer"
                  >
                    <Ban className="size-3.5 text-destructive" />
                    Block Peer
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>

          {/* Shared Topic & Level */}
          <div className="space-y-1.5 pt-1">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span className="font-medium">Shared Topic:</span>
              {match.breakdown.sharedTopicsCount > 1 && (
                <span className="text-[11px] font-mono text-primary font-medium">
                  +{match.breakdown.sharedTopicsCount - 1} more shared
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {bestTopicItem && (
                <>
                  <TopicChip topic={bestTopicItem.topic} />
                  <LevelPill level={bestTopicItem.level} />
                </>
              )}
              <span className="text-xs text-muted-foreground flex items-center gap-1 font-mono">
                <Clock className="w-3 h-3 text-muted-foreground" />
                {daysStudying}d diff
              </span>
            </div>
          </div>

          {/* Availability summary */}
          <div className="space-y-1 pt-0.5">
            <span className="text-xs font-medium text-muted-foreground block">
              Availability:
            </span>
            <p className="text-xs text-foreground/90 flex items-center gap-1.5 font-sans">
              <Calendar className="w-3.5 h-3.5 text-primary shrink-0" />
              <span className="truncate">{availabilityText}</span>
            </p>
          </div>

          {/* Short bio preview if present */}
          {profile.bio && (
            <p className="text-xs text-muted-foreground line-clamp-2 italic bg-muted/30 p-2.5 rounded-xl border border-border/40">
              &ldquo;{profile.bio}&rdquo;
            </p>
          )}
        </CardContent>

        {/* Footer Action: View Profile */}
        <div className="pt-4 mt-4 border-t border-border/50">
          <Link href={`/peers/${user.id}`} className="block w-full">
            <Button
              className="w-full h-10 min-h-[44px] rounded-xl font-semibold bg-primary hover:bg-primary-hover text-primary-foreground text-xs shadow-sm hover:shadow-orange-500/20"
            >
              View profile
              <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
            </Button>
          </Link>
        </div>

        {/* Safety Dialogs */}
        <ReportDialog
          targetUser={{ id: user.id, name: user.name }}
          open={reportOpen}
          onOpenChange={setReportOpen}
        />
        <BlockDialog
          targetUser={{ id: user.id, name: user.name }}
          open={blockOpen}
          onOpenChange={setBlockOpen}
          onBlocked={() => setIsBlocked(true)}
        />
      </Card>
    </motion.div>
  );
}
