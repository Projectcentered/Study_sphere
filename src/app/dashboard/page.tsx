import * as React from "react";
import Link from "next/link";
import { ObjectId } from "mongodb";
import { requireUser } from "@/lib/session";
import { getDb } from "@/lib/mongodb";
import { PageContainer } from "@/components/shared/page-container";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Users, Calendar, ArrowRight, ShieldCheck, CheckCircle2, AlertCircle, MessageSquare, Inbox } from "lucide-react";
import type { Profile } from "@/types";

async function DashboardContent() {
  const session = await requireUser();
  const db = await getDb();

  const userRole =
    (session.user as unknown as { role?: string }).role || "student";
  const userStatus =
    (session.user as unknown as { status?: string }).status || "active";

  const userIdStr = session.user.id;
  const userObjId = ObjectId.isValid(userIdStr) ? new ObjectId(userIdStr) : null;

  const profile = await db.collection<Profile>("profiles").findOne({
    $or: [
      { userId: userIdStr },
      ...(userObjId ? [{ userId: userObjId as unknown as string }] : []),
    ],
  });

  const isProfileComplete = Boolean(profile?.profileComplete);

  return (
    <main className="min-h-[calc(100vh-4rem)] py-10">
      <PageContainer>
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Badge
                variant="outline"
                className="border-primary/40 text-primary capitalize font-mono text-xs"
              >
                {userRole} account
              </Badge>
              <Badge
                variant="secondary"
                className="bg-emerald-500/10 text-emerald-500 text-xs gap-1"
              >
                <ShieldCheck className="size-3" />
                {userStatus}
              </Badge>
              {isProfileComplete ? (
                <Badge variant="outline" className="text-emerald-500 border-emerald-500/30 text-xs gap-1">
                  <CheckCircle2 className="size-3" />
                  Profile Complete
                </Badge>
              ) : (
                <Badge variant="outline" className="text-amber-500 border-amber-500/30 text-xs gap-1">
                  <AlertCircle className="size-3" />
                  Profile Incomplete
                </Badge>
              )}
            </div>
            <h1 className="font-heading text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
              Welcome, {session.user.name || "Student"}!
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              {isProfileComplete
                ? "Your study profile is active. Ready to discover study partners."
                : "Complete your study profile to unlock peer matching."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link href="/chat">
              <Button variant="outline" className="gap-2">
                <MessageSquare className="size-4" />
                Study Chats
              </Button>
            </Link>
            <Link href="/dashboard/requests">
              <Button variant="outline" className="gap-2">
                <Inbox className="size-4" />
                Requests
              </Button>
            </Link>
            <Link href="/peers">
              <Button className="primary-glow">
                <Users className="size-4 mr-2" />
                Find Peers
              </Button>
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="rounded-2xl border-border/80 bg-card p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="size-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                    <Users className="size-5" />
                  </div>
                  <h2 className="font-heading text-xl font-bold">Study Profile</h2>
                </div>
                {isProfileComplete && (
                  <Badge variant="secondary" className="font-mono text-xs">
                    {profile?.topics?.length || 0} topics
                  </Badge>
                )}
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed mb-6">
                {isProfileComplete
                  ? `Your profile is setup with ${profile?.topics?.map((t) => t.topic).join(", ")}. You can update your topics, skill level, and weekly availability anytime.`
                  : "Complete your study profile with skills (JavaScript, Python, DSA, Web Dev), proficiency levels, and availability slots to start matching with peers."}
              </p>
            </div>
            <div>
              <Link href={isProfileComplete ? "/dashboard/profile" : "/onboarding"}>
                <Button variant={isProfileComplete ? "outline" : "default"} className="min-h-[44px]">
                  {isProfileComplete ? "Edit Study Profile" : "Setup Study Profile"}
                  <ArrowRight className="size-4 ml-1.5" />
                </Button>
              </Link>
            </div>
          </Card>

          <Card className="rounded-2xl border-border/80 bg-card p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-3 mb-3">
                <div className="size-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                  <Calendar className="size-5" />
                </div>
                <h2 className="font-heading text-xl font-bold">Upcoming Sessions</h2>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed mb-6">
                No study sessions scheduled yet. Once you connect with a peer, propose a weekly study slot here.
              </p>
            </div>
            <div>
              <Link href="/peers">
                <Button variant="outline" className="min-h-[44px]">
                  Browse Matching Peers
                  <ArrowRight className="size-4 ml-1.5" />
                </Button>
              </Link>
            </div>
          </Card>
        </div>
      </PageContainer>
    </main>
  );
}

function DashboardSkeleton() {
  return (
    <PageContainer className="py-10 space-y-8">
      <div className="space-y-3">
        <Skeleton className="h-6 w-32 rounded-lg" />
        <Skeleton className="h-10 w-64 rounded-xl" />
        <Skeleton className="h-4 w-48 rounded" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Skeleton className="h-48 rounded-2xl" />
        <Skeleton className="h-48 rounded-2xl" />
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
