import * as React from "react";
import { Metadata } from "next";
import Link from "next/link";
import { ObjectId } from "mongodb";
import {
  Users,
  Calendar,
  MessageSquare,
  Inbox,
  UserCheck,
} from "lucide-react";
import { requireUser } from "@/lib/session";
import { getDb } from "@/lib/mongodb";
import { computeStudyMatch } from "@/lib/match";
import { PageContainer } from "@/components/shared/page-container";
import { StatCard } from "@/components/shared/stat-card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { DashboardChecklist } from "@/components/dashboard/dashboard-checklist";
import { UpcomingSessions, type UpcomingSessionItem } from "@/components/dashboard/upcoming-sessions";
import { RecommendedPeers } from "@/components/dashboard/recommended-peers";
import type { PeerItemData } from "@/components/peers/peer-card";
import type { Profile, Schedule, StudyRequest } from "@/types";

export const metadata: Metadata = {
  title: "Dashboard | StudySphere",
  description: "Your personalized study hub, upcoming sessions, and peer recommendations.",
};

async function DashboardContent() {
  const session = await requireUser();
  const db = await getDb();

  const userIdStr = session.user.id;
  const userObjId = ObjectId.isValid(userIdStr) ? new ObjectId(userIdStr) : null;

  const firstName = (session.user.name || "Student").trim().split(/\s+/)[0];

  // 1. Fetch current profile
  const profile = await db.collection<Profile>("profiles").findOne({
    $or: [
      { userId: userIdStr },
      ...(userObjId ? [{ userId: userObjId as unknown as string }] : []),
    ],
  });

  const isProfileComplete = Boolean(profile?.profileComplete);

  // Calculate profile completeness score (0 - 100%)
  let completeness = 0;
  if (profile) {
    if (profile.topics && profile.topics.length > 0) completeness += 35;
    if (profile.availability && profile.availability.length > 0) completeness += 25;
    if (profile.goal) completeness += 15;
    if (profile.institution) completeness += 10;
    if (profile.bio) completeness += 15;
  }
  if (isProfileComplete && completeness < 75) completeness = 100;

  // 2. Pending study requests received
  const pendingRequestsCount = await db.collection("requests").countDocuments({
    $or: [
      { toUserId: userIdStr },
      ...(userObjId ? [{ toUserId: userObjId as unknown as string }] : []),
    ],
    status: "pending",
  });

  // 3. Peers connected (accepted requests)
  const userMatchConditions = [
    { fromUserId: userIdStr },
    { toUserId: userIdStr },
    ...(userObjId
      ? [
          { fromUserId: userObjId as unknown as string },
          { toUserId: userObjId as unknown as string },
        ]
      : []),
  ];

  const connectedPeersCount = await db.collection("requests").countDocuments({
    $or: userMatchConditions,
    status: "accepted",
  });

  // 4. Study sessions this week
  const now = new Date();
  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - now.getDay());
  startOfWeek.setHours(0, 0, 0, 0);

  const endOfWeek = new Date(startOfWeek);
  endOfWeek.setDate(startOfWeek.getDate() + 7);

  // Fetch accepted request IDs to link schedules
  const acceptedRequests = await db
    .collection<StudyRequest>("requests")
    .find({
      $or: userMatchConditions,
      status: "accepted",
    })
    .toArray();

  const acceptedRequestIds = acceptedRequests.map((r) =>
    r._id ? r._id.toString() : ""
  );
  const acceptedReqObjIds = acceptedRequestIds
    .filter((id) => ObjectId.isValid(id))
    .map((id) => new ObjectId(id));

  const sessionsThisWeekCount = await db.collection("schedules").countDocuments({
    $or: [
      { requestId: { $in: acceptedRequestIds } },
      ...(acceptedReqObjIds.length > 0
        ? [{ requestId: { $in: acceptedReqObjIds as unknown as string[] } }]
        : []),
    ],
    status: "confirmed",
    startsAt: { $gte: startOfWeek, $lt: endOfWeek },
  });

  // 5. Checklist status checks
  const sentRequestsCount = await db.collection("requests").countDocuments({
    $or: [
      { fromUserId: userIdStr },
      ...(userObjId ? [{ fromUserId: userObjId as unknown as string }] : []),
    ],
  });

  const totalSchedulesCount = await db.collection("schedules").countDocuments({
    $or: [
      { requestId: { $in: acceptedRequestIds } },
      ...(acceptedReqObjIds.length > 0
        ? [{ requestId: { $in: acceptedReqObjIds as unknown as string[] } }]
        : []),
    ],
  });

  // 6. Upcoming sessions (next 3)
  const rawUpcoming = await db
    .collection<Schedule>("schedules")
    .find({
      $or: [
        { requestId: { $in: acceptedRequestIds } },
        ...(acceptedReqObjIds.length > 0
          ? [{ requestId: { $in: acceptedReqObjIds as unknown as string[] } }]
          : []),
      ],
      status: "confirmed",
      startsAt: { $gte: now },
    })
    .sort({ startsAt: 1 })
    .limit(3)
    .toArray();

  const hasUserColl = await db.listCollections({ name: "user" }).hasNext();
  const userColl = hasUserColl ? db.collection("user") : db.collection("users");

  const upcomingSessions: UpcomingSessionItem[] = await Promise.all(
    rawUpcoming.map(async (sess) => {
      const parentReq = acceptedRequests.find(
        (r) => (r._id ? r._id.toString() : "") === String(sess.requestId)
      );
      const otherUserId =
        String(parentReq?.fromUserId) === userIdStr
          ? String(parentReq?.toUserId)
          : String(parentReq?.fromUserId);

      const otherUser = await userColl.findOne({
        $or: [
          { id: otherUserId },
          ...(ObjectId.isValid(otherUserId) ? [{ _id: new ObjectId(otherUserId) }] : []),
        ],
      });

      const peerName = otherUser?.name || "Study Peer";
      const initials = peerName.slice(0, 2).toUpperCase();

      return {
        id: sess._id ? sess._id.toString() : "",
        requestId: String(sess.requestId),
        peerName,
        peerInitials: initials,
        topic: parentReq?.topic || "Study Session",
        startsAt:
          sess.startsAt instanceof Date
            ? sess.startsAt.toISOString()
            : new Date(sess.startsAt).toISOString(),
        repeatWeekly: sess.repeatWeekly,
      };
    })
  );

  // 7. Recommended peers (top 3)
  let recommendedPeers: PeerItemData[] = [];
  if (isProfileComplete && profile) {
    // Get blocks
    const blocks = await db
      .collection("blocks")
      .find({
        $or: [
          { blockerId: userIdStr },
          { blockedId: userIdStr },
        ],
      })
      .toArray();

    const excludedIds = new Set<string>([userIdStr]);
    blocks.forEach((b) => {
      if (b.blockerId) excludedIds.add(String(b.blockerId));
      if (b.blockedId) excludedIds.add(String(b.blockedId));
    });

    const activeUsers = await userColl
      .find({
        status: "active",
        emailVerified: true,
      })
      .toArray();

    const eligibleUserMap = new Map<string, { id: string; name: string }>();
    activeUsers.forEach((u) => {
      const uId = u._id ? u._id.toString() : String(u.id);
      if (!excludedIds.has(uId)) {
        eligibleUserMap.set(uId, { id: uId, name: u.name || "Student" });
      }
    });

    const candidateProfiles = await db
      .collection<Profile>("profiles")
      .find({
        profileComplete: true,
      })
      .toArray();

    const matchedPeers: PeerItemData[] = [];
    for (const cp of candidateProfiles) {
      const cpUserId = String(cp.userId);
      const peerUser = eligibleUserMap.get(cpUserId);
      if (!peerUser) continue;

      const matchRes = computeStudyMatch(profile, cp);
      if (matchRes && matchRes.score > 0) {
        matchedPeers.push({
          profile: cp,
          user: peerUser,
          match: matchRes,
        });
      }
    }

    // Sort by match score descending and take top 3
    matchedPeers.sort((a, b) => b.match.score - a.match.score);
    recommendedPeers = matchedPeers.slice(0, 3);
  }

  return (
    <main className="min-h-[calc(100vh-4rem)] py-8 px-4 sm:px-6">
      <PageContainer className="space-y-8">
        {/* Header Greeting & Quick Actions */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight">
              Hello, {firstName}! 👋
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Track your study goals, plan sessions, and find compatible learning partners.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link href="/peers">
              <Button size="sm" className="rounded-xl font-bold bg-primary hover:bg-primary-hover text-primary-foreground gap-1.5 shadow-xs">
                <Users className="size-4" />
                Find peers
              </Button>
            </Link>
            <Link href="/dashboard/requests">
              <Button size="sm" variant="outline" className="rounded-xl gap-1.5 border-border/80">
                <Inbox className="size-4" />
                My requests
              </Button>
            </Link>
            <Link href="/chat">
              <Button size="sm" variant="outline" className="rounded-xl gap-1.5 border-border/80">
                <MessageSquare className="size-4" />
                Open chats
              </Button>
            </Link>
          </div>
        </div>

        {/* Row of 4 StatCards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            label="Profile Complete"
            value={`${completeness}%`}
            icon={UserCheck}
            description={isProfileComplete ? "Ready for matches" : "Incomplete profile"}
            trend={isProfileComplete ? { value: "Active", isPositive: true } : undefined}
          />
          <StatCard
            label="Pending Requests"
            value={pendingRequestsCount}
            icon={Inbox}
            description="Awaiting response"
          />
          <StatCard
            label="Sessions This Week"
            value={sessionsThisWeekCount}
            icon={Calendar}
            description="Confirmed slots"
          />
          <StatCard
            label="Peers Connected"
            value={connectedPeersCount}
            icon={Users}
            description="Active study pairs"
          />
        </div>

        {/* Adaptive Checklist */}
        <DashboardChecklist
          profileComplete={isProfileComplete}
          hasSentRequest={sentRequestsCount > 0}
          hasScheduledSession={totalSchedulesCount > 0}
        />

        {/* Upcoming Sessions & Recommended Peers */}
        <div className="space-y-8">
          <UpcomingSessions sessions={upcomingSessions} />
          <RecommendedPeers peers={recommendedPeers} isProfileComplete={isProfileComplete} />
        </div>
      </PageContainer>
    </main>
  );
}

function DashboardSkeleton() {
  return (
    <PageContainer className="py-8 space-y-8">
      <div className="flex flex-col sm:flex-row justify-between gap-4">
        <div className="space-y-2">
          <Skeleton className="h-8 w-48 rounded-xl" />
          <Skeleton className="h-4 w-72 rounded-md" />
        </div>
        <div className="flex gap-2">
          <Skeleton className="h-9 w-28 rounded-xl" />
          <Skeleton className="h-9 w-28 rounded-xl" />
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <Skeleton key={i} className="h-28 rounded-2xl" />
        ))}
      </div>

      <Skeleton className="h-44 rounded-2xl" />
      <Skeleton className="h-48 rounded-2xl" />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-64 rounded-2xl" />
        ))}
      </div>
    </PageContainer>
  );
}

export default function DashboardPage() {
  return (
    <React.Suspense fallback={<DashboardSkeleton />}>
      <DashboardContent />
    </React.Suspense>
  );
}
