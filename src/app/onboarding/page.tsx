import * as React from "react";
import { redirect } from "next/navigation";
import { ObjectId } from "mongodb";
import { requireUser } from "@/lib/session";
import { getDb } from "@/lib/mongodb";
import { PageContainer } from "@/components/shared/page-container";
import { ProfileWizard } from "@/components/profile/profile-wizard";
import { Skeleton } from "@/components/ui/skeleton";
import type { Profile } from "@/types";

async function OnboardingContent() {
  const session = await requireUser();
  const db = await getDb();

  const userIdStr = session.user.id;
  const userObjId = ObjectId.isValid(userIdStr) ? new ObjectId(userIdStr) : null;

  // Check if user already finished onboarding
  const existingProfile = await db.collection<Profile>("profiles").findOne({
    $or: [
      { userId: userIdStr },
      ...(userObjId ? [{ userId: userObjId as unknown as string }] : []),
    ],
  });

  if (existingProfile?.profileComplete) {
    redirect("/dashboard");
  }

  // Convert MongoDB ObjectId to string for safe serialization
  const serializedProfile = existingProfile
    ? {
        ...existingProfile,
        _id: existingProfile._id ? existingProfile._id.toString() : undefined,
        userId: existingProfile.userId ? existingProfile.userId.toString() : userIdStr,
      }
    : null;

  return (
    <main className="min-h-[calc(100vh-4rem)] py-8 md:py-12">
      <PageContainer size="lg">
        <ProfileWizard
          mode="onboarding"
          user={{
            id: session.user.id,
            name: session.user.name,
            email: session.user.email,
          }}
          initialProfile={serializedProfile}
        />
      </PageContainer>
    </main>
  );
}

function OnboardingSkeleton() {
  return (
    <PageContainer size="lg" className="py-8 md:py-12">
      <div className="space-y-6">
        <Skeleton className="h-10 w-64 rounded-xl" />
        <Skeleton className="h-3 w-full rounded-full" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <Skeleton className="lg:col-span-7 h-[420px] rounded-2xl" />
          <Skeleton className="lg:col-span-5 h-[340px] rounded-2xl" />
        </div>
      </div>
    </PageContainer>
  );
}

export default function OnboardingPage() {
  return (
    <React.Suspense fallback={<OnboardingSkeleton />}>
      <OnboardingContent />
    </React.Suspense>
  );
}
