import * as React from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ObjectId } from "mongodb";
import {
  ArrowLeft,
  Building2,
  Calendar,
  Clock,
  Send,
  Sparkles,
  Target,
  CheckCircle2,
  BookOpen,
  Info,
} from "lucide-react";
import { requireUser } from "@/lib/session";
import { getDb } from "@/lib/mongodb";
import { computeStudyMatch } from "@/lib/match";
import { formatAvailabilitySummary } from "@/lib/format-availability";
import { PageContainer } from "@/components/shared/page-container";
import { AvatarInitials } from "@/components/shared/avatar-initials";
import { MatchBadge } from "@/components/shared/match-badge";
import { TopicChip } from "@/components/shared/topic-chip";
import { LevelPill } from "@/components/shared/level-pill";
import { PeerActionMenu } from "@/components/safety/peer-action-menu";
import { SendRequestDialog } from "@/components/requests/send-request-dialog";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import type { Profile } from "@/types";

interface PeerPageProps {
  params: Promise<{ id: string }>;
}

async function PeerDetailContent({ params }: { params: Promise<{ id: string }> }) {
  const { id: peerId } = await params;
  const session = await requireUser();
  const db = await getDb();

  const currentUserIdStr = session.user.id;
  if (peerId === currentUserIdStr) {
    redirect("/peers");
  }

  const currentUserObjId = ObjectId.isValid(currentUserIdStr)
    ? new ObjectId(currentUserIdStr)
    : null;
  const peerObjId = ObjectId.isValid(peerId) ? new ObjectId(peerId) : null;

  // 1. Fetch current user profile
  const currentProfile = await db.collection<Profile>("profiles").findOne({
    $or: [
      { userId: currentUserIdStr },
      ...(currentUserObjId ? [{ userId: currentUserObjId as unknown as string }] : []),
    ],
  });

  if (!currentProfile || !currentProfile.profileComplete) {
    redirect("/onboarding");
  }

  // 2. Check blocks
  const blockConditions: Array<Record<string, unknown>> = [
    { blockerId: currentUserIdStr, blockedId: peerId },
    { blockerId: peerId, blockedId: currentUserIdStr },
  ];
  if (currentUserObjId) {
    blockConditions.push(
      { blockerId: currentUserObjId as unknown as string, blockedId: peerId },
      { blockerId: peerId, blockedId: currentUserObjId as unknown as string }
    );
  }
  if (peerObjId) {
    blockConditions.push(
      { blockerId: currentUserIdStr, blockedId: peerObjId as unknown as string },
      { blockerId: peerObjId as unknown as string, blockedId: currentUserIdStr }
    );
  }

  const isBlocked = await db.collection("blocks").findOne({ $or: blockConditions });
  if (isBlocked) {
    notFound();
  }

  // 3. Find peer user (ensuring status: active and emailVerified: true)
  // STRICT PRIVACY: only _id, id, name are selected. dateOfBirth and email are NEVER fetched or exposed.
  const hasUserColl = await db.listCollections({ name: "user" }).hasNext();
  const primaryColl = hasUserColl ? db.collection("user") : db.collection("users");

  const peerUserConditions: Array<Record<string, unknown>> = [
    { id: peerId },
    ...(peerObjId ? [{ _id: peerObjId }] : []),
  ];

  let peerUser = await primaryColl.findOne(
    {
      $or: peerUserConditions,
      status: "active",
      emailVerified: true,
    },
    { projection: { _id: 1, id: 1, name: 1, isDemo: 1 } }
  );

  if (!peerUser && hasUserColl) {
    peerUser = await db.collection("users").findOne(
      {
        $or: peerUserConditions,
        status: "active",
        emailVerified: true,
      },
      { projection: { _id: 1, id: 1, name: 1, isDemo: 1 } }
    );
  }

  if (!peerUser) {
    notFound();
  }

  // 4. Fetch peer profile
  const peerProfileConditions: Array<Record<string, unknown>> = [
    { userId: peerId },
    ...(peerObjId ? [{ userId: peerObjId as unknown as string }] : []),
  ];

  const peerProfile = await db.collection<Profile>("profiles").findOne({
    $or: peerProfileConditions,
    profileComplete: true,
  });

  if (!peerProfile) {
    notFound();
  }

  // 5. Compute match score and breakdown
  const match = computeStudyMatch(currentProfile, peerProfile);
  if (!match) {
    // PRD: Only profiles sharing at least one topic are valid matches
    notFound();
  }

  // Set of current user's topics for highlighting shared skills
  const currentUserTopicsSet = new Set(
    currentProfile.topics.map((t) => t.topic.toLowerCase().trim())
  );

  const calculateDays = (dateVal: Date | string | number | undefined) => {
    if (!dateVal) return 0;
    if (typeof dateVal === "number") return dateVal;
    const date = new Date(dateVal);
    if (isNaN(date.getTime())) return 0;
    const now = new Date();
    return Math.max(0, Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24)));
  };

  const peerName = peerUser.name || "Student";
  const breakdown = match.breakdown;

  // Breakdown metrics definition
  const breakdownItems = [
    {
      label: "Same Topic",
      points: breakdown.topicPoints,
      max: 35,
      detail: `${breakdown.sharedTopicsCount} shared topic${breakdown.sharedTopicsCount > 1 ? "s" : ""}`,
    },
    {
      label: "Level Match",
      points: breakdown.levelPoints,
      max: 20,
      detail: breakdown.levelPoints === 20 ? "Exact skill level match" : breakdown.levelPoints === 10 ? "1 level apart" : "2 levels apart",
    },
    {
      label: "Days Studying",
      points: Math.round(breakdown.daysPoints * 10) / 10,
      max: 15,
      detail: breakdown.daysDifference !== undefined ? `${breakdown.daysDifference} days gap on primary skill` : "Study timeline",
    },
    {
      label: "Availability Overlap",
      points: breakdown.availabilityPoints,
      max: 20,
      detail: `${breakdown.sharedSlotsCount} overlapping time slot${breakdown.sharedSlotsCount === 1 ? "" : "s"}`,
    },
    {
      label: "Study Goal",
      points: breakdown.goalPoints,
      max: 10,
      detail: breakdown.goalPoints === 10 ? "Same study goal" : "Different goals",
    },
  ];

  return (
    <main className="min-h-[calc(100vh-4rem)] py-8 md:py-12">
      <PageContainer size="lg">
        {/* Navigation Breadcrumb / Back button */}
        <div className="mb-6">
          <Link href="/peers">
            <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground hover:text-foreground">
              <ArrowLeft className="w-4 h-4" />
              Back to Find Peers
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT COLUMN: Peer Profile Details */}
          <div className="lg:col-span-7 space-y-6">
            <Card className="rounded-2xl border-border/70 bg-card p-6 sm:p-8 shadow-sm">
              <CardContent className="p-0 space-y-6">
                {/* Profile Header */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-border/50">
                  <div className="flex items-center gap-4">
                    <AvatarInitials name={peerName} size="lg" className="h-16 w-16 text-xl" />
                    <div>
                      <div className="flex items-center gap-2">
                        <h1 className="font-heading font-bold text-2xl text-foreground">
                          {peerName}
                        </h1>
                        <Badge
                          variant="secondary"
                          className="bg-emerald-500/10 text-emerald-500 text-xs gap-1 font-mono"
                        >
                          <CheckCircle2 className="w-3 h-3" />
                          Verified
                        </Badge>
                        {(Boolean((peerUser as { isDemo?: boolean }).isDemo) || Boolean(peerProfile.isDemo)) && (
                          <Badge
                            variant="secondary"
                            className="bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 text-xs gap-1 font-mono"
                          >
                            Demo
                          </Badge>
                        )}
                      </div>

                      {peerProfile.institution ? (
                        <p className="text-sm text-muted-foreground flex items-center gap-1.5 mt-1">
                          <Building2 className="w-4 h-4 text-muted-foreground/80" />
                          <span>{peerProfile.institution}</span>
                        </p>
                      ) : (
                        <p className="text-sm text-muted-foreground mt-1">College Learner</p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <MatchBadge score={match.score} bucket={match.bucket} />
                    <PeerActionMenu targetUser={{ id: peerId, name: peerName }} />
                  </div>
                </div>

                {/* Bio */}
                {peerProfile.bio && (
                  <div className="space-y-1.5">
                    <span className="text-xs font-mono uppercase tracking-wider text-muted-foreground font-semibold">
                      About & Study Style
                    </span>
                    <p className="text-sm text-foreground/90 leading-relaxed italic bg-muted/30 p-4 rounded-xl border border-border/40">
                      &ldquo;{peerProfile.bio}&rdquo;
                    </p>
                  </div>
                )}

                {/* Study Goal */}
                <div className="space-y-1.5">
                  <span className="text-xs font-mono uppercase tracking-wider text-muted-foreground font-semibold">
                    Primary Goal
                  </span>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="px-3 py-1 text-sm font-medium border-primary/30 text-primary capitalize flex items-center gap-1.5">
                      <Target className="w-3.5 h-3.5" />
                      {peerProfile.goal === "skill" && "Learning a skill"}
                      {peerProfile.goal === "exam" && "Exam preparation"}
                      {peerProfile.goal === "college_subject" && "College subject"}
                      {peerProfile.goal === "other" && "General study"}
                    </Badge>
                  </div>
                </div>

                {/* Topics & Levels */}
                <div className="space-y-3">
                  <span className="text-xs font-mono uppercase tracking-wider text-muted-foreground font-semibold flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5 text-primary" />
                    Study Topics ({peerProfile.topics?.length || 0})
                  </span>

                  <div className="space-y-2.5">
                    {peerProfile.topics?.map((topicItem, idx) => {
                      const isShared = currentUserTopicsSet.has(topicItem.topic.toLowerCase().trim());
                      const days = calculateDays(topicItem.studyingSince);
                      return (
                        <div
                          key={idx}
                          className={`p-3.5 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                            isShared
                              ? "bg-primary/5 border-primary/30"
                              : "bg-muted/20 border-border/60"
                          }`}
                        >
                          <div className="flex items-center gap-2.5 flex-wrap">
                            <TopicChip topic={topicItem.topic} />
                            <LevelPill level={topicItem.level} />
                            {isShared && (
                              <Badge className="bg-primary/10 text-primary border-primary/30 font-medium text-[11px] gap-1">
                                <Sparkles className="w-3 h-3" />
                                Shared Skill
                              </Badge>
                            )}
                          </div>

                          <div className="text-xs text-muted-foreground font-mono flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-muted-foreground" />
                            <span>{days === 0 ? "Started today" : `${days} days studying`}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Weekly Availability */}
                <div className="space-y-2.5 pt-2 border-t border-border/50">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono uppercase tracking-wider text-muted-foreground font-semibold flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-primary" />
                      Weekly Availability
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {formatAvailabilitySummary(peerProfile.availability)}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {peerProfile.availability?.map((slot, idx) => (
                      <Badge
                        key={idx}
                        variant="secondary"
                        className="px-2.5 py-1 text-xs font-mono uppercase tracking-wide"
                      >
                        {slot.day} • {slot.slot}
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* Study Request CTA */}
                <div className="pt-6 border-t border-border/60 space-y-3">
                  <SendRequestDialog
                    targetUser={{ id: peerId, name: peerName }}
                    sharedTopics={currentProfile.topics
                      .filter((ct) =>
                        peerProfile.topics?.some(
                          (pt) => pt.topic.toLowerCase().trim() === ct.topic.toLowerCase().trim()
                        )
                      )
                      .map((t) => t.topic)}
                    trigger={
                      <Button
                        className="w-full h-12 rounded-xl text-sm font-semibold bg-primary hover:bg-primary-hover text-primary-foreground shadow-md hover:shadow-orange-500/20 flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <Send className="w-4 h-4" />
                        Send study request
                      </Button>
                    }
                  />
                  <p className="text-xs text-center text-muted-foreground flex items-center justify-center gap-1">
                    <Info className="w-3.5 h-3.5 text-muted-foreground" />
                    Private 1-on-1 chat unlocks once {peerName} accepts your request.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* RIGHT COLUMN: "Why this match" Score Breakdown */}
          <div className="lg:col-span-5 sticky top-24 space-y-6">
            <Card className="rounded-2xl border-border/70 bg-card p-6 shadow-sm">
              <CardHeader className="p-0 mb-6">
                <div className="flex items-center justify-between mb-1">
                  <CardTitle className="font-heading font-bold text-lg flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-primary" />
                    Why this match
                  </CardTitle>
                  <Badge variant="outline" className="font-mono text-xs border-primary/40 text-primary font-bold">
                    {match.score} / 100
                  </Badge>
                </div>
                <CardDescription className="text-xs">
                  Transparent rule-based compatibility score comparing your skills, levels, and schedule.
                </CardDescription>
              </CardHeader>

              <CardContent className="p-0 space-y-5">
                {breakdownItems.map((item, idx) => {
                  const percent = Math.min(100, Math.round((item.points / item.max) * 100));
                  return (
                    <div key={idx} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-foreground">
                          {item.label}
                        </span>
                        <span className="font-mono font-bold text-primary">
                          {item.points} <span className="text-muted-foreground font-normal">/ {item.max} pts</span>
                        </span>
                      </div>

                      {/* Horizontal progress bar */}
                      <div className="w-full bg-muted/80 rounded-full h-2.5 overflow-hidden border border-border/40">
                        <div
                          className="bg-primary h-full transition-all duration-300 ease-out rounded-full"
                          style={{ width: `${percent}%` }}
                        />
                      </div>

                      <div className="text-[11px] text-muted-foreground flex items-center justify-between">
                        <span>{item.detail}</span>
                        <span className="font-mono text-[10px] text-muted-foreground/80">{percent}%</span>
                      </div>
                    </div>
                  );
                })}

                {/* Score summary note */}
                <div className="p-3.5 rounded-xl bg-muted/30 border border-border/40 text-xs text-muted-foreground leading-relaxed mt-4">
                  <span className="font-semibold text-foreground block mb-0.5">Scoring Engine Rules:</span>
                  Shared topics (35 pts), level closeness (20 pts), days studying consistency (15 pts), overlapping free slots (20 pts), and study goal alignment (10 pts).
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </PageContainer>
    </main>
  );
}

function PeerDetailSkeleton() {
  return (
    <PageContainer size="lg" className="py-8 md:py-12">
      <Skeleton className="h-9 w-32 rounded-lg mb-6" />
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <Skeleton className="lg:col-span-7 h-[500px] rounded-2xl" />
        <Skeleton className="lg:col-span-5 h-[380px] rounded-2xl" />
      </div>
    </PageContainer>
  );
}

export default function PeerDetailPage({ params }: PeerPageProps) {
  return (
    <React.Suspense fallback={<PeerDetailSkeleton />}>
      <PeerDetailContent params={params} />
    </React.Suspense>
  );
}
