import * as React from "react";
import Link from "next/link";
import { requireUser } from "@/lib/session";
import { PageContainer } from "@/components/shared/page-container";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Users, Calendar, ArrowRight, ShieldCheck } from "lucide-react";

async function DashboardContent() {
  const session = await requireUser();

  const userRole =
    (session.user as unknown as { role?: string }).role || "student";
  const userStatus =
    (session.user as unknown as { status?: string }).status || "active";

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
            </div>
            <h1 className="font-heading text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
              Welcome, {session.user.name || "Student"}!
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Your StudySphere account is verified and active.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link href="/peers">
              <Button className="primary-glow">
                <Users className="size-4 mr-2" />
                Find Peers
              </Button>
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="rounded-2xl border-border/80 bg-card p-6">
            <div className="flex items-center gap-3 mb-3">
              <div className="size-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                <Users className="size-5" />
              </div>
              <h2 className="font-heading text-xl font-bold">Study Profile</h2>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed mb-6">
              Complete your study profile with skills (JavaScript, Python, DSA, Web Dev), proficiency levels, and availability slots to start matching with peers.
            </p>
            <Link href="/onboarding">
              <Button variant="outline" className="min-h-[44px]">
                Setup Study Profile
                <ArrowRight className="size-4 ml-1.5" />
              </Button>
            </Link>
          </Card>

          <Card className="rounded-2xl border-border/80 bg-card p-6">
            <div className="flex items-center gap-3 mb-3">
              <div className="size-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                <Calendar className="size-5" />
              </div>
              <h2 className="font-heading text-xl font-bold">Upcoming Sessions</h2>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed mb-6">
              No study sessions scheduled yet. Once you connect with a peer, propose a weekly study slot here.
            </p>
            <Link href="/peers">
              <Button variant="outline" className="min-h-[44px]">
                Browse Matching Peers
                <ArrowRight className="size-4 ml-1.5" />
              </Button>
            </Link>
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
        <Skeleton className="h-5 w-32" />
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-4 w-48" />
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
