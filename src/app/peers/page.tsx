import * as React from "react";
import Link from "next/link";
import { ObjectId } from "mongodb";
import { BookOpen } from "lucide-react";
import { requireUser } from "@/lib/session";
import { getDb } from "@/lib/mongodb";
import { PageContainer } from "@/components/shared/page-container";
import { SectionHeading } from "@/components/shared/section-heading";
import { EmptyState } from "@/components/shared/empty-state";
import { PeerFinder } from "@/components/peers/peer-finder";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { Profile } from "@/types";

async function PeersContent() {
  const session = await requireUser();
  const db = await getDb();

  const userIdStr = session.user.id;
  const userObjId = ObjectId.isValid(userIdStr) ? new ObjectId(userIdStr) : null;

  // Verify current user has a complete profile
  const profile = await db.collection<Profile>("profiles").findOne({
    $or: [
      { userId: userIdStr },
      ...(userObjId ? [{ userId: userObjId as unknown as string }] : []),
    ],
  });

  if (!profile || !profile.profileComplete) {
    return (
      <main className="min-h-[calc(100vh-4rem)] py-12">
        <PageContainer>
          <div className="max-w-md mx-auto">
            <EmptyState
              icon={BookOpen}
              title="Complete your study profile first"
              description="To match with peers who share your skills and free hours, you need to set up your study topics, level, and weekly availability."
              action={
                <Link href="/onboarding">
                  <Button className="rounded-xl min-h-[44px] bg-primary hover:bg-primary-hover text-primary-foreground font-semibold px-6">
                    Complete Study Profile
                  </Button>
                </Link>
              }
            />
          </div>
        </PageContainer>
      </main>
    );
  }

  return (
    <main className="min-h-[calc(100vh-4rem)] py-8 md:py-12">
      <PageContainer>
        <div className="mb-8">
          <SectionHeading
            title="Find Study Peers"
            subtitle="Discover verified learners studying the exact same skills at your level, ranked by compatibility."
          />
        </div>

        <React.Suspense fallback={<PeersSkeleton />}>
          <PeerFinder />
        </React.Suspense>
      </PageContainer>
    </main>
  );
}

function PeersSkeleton() {
  return (
    <div className="space-y-8">
      <Skeleton className="h-28 w-full rounded-2xl" />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-64 w-full rounded-2xl" />
        ))}
      </div>
    </div>
  );
}

export default function PeersPage() {
  return (
    <React.Suspense fallback={<PeersSkeleton />}>
      <PeersContent />
    </React.Suspense>
  );
}
