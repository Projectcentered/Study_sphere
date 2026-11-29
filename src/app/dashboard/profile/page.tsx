import * as React from "react";
import Link from "next/link";
import { ObjectId } from "mongodb";
import { ArrowLeft } from "lucide-react";
import { requireUser } from "@/lib/session";
import { getDb } from "@/lib/mongodb";
import { PageContainer } from "@/components/shared/page-container";
import { ProfileWizard } from "@/components/profile/profile-wizard";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { Profile } from "@/types";

async function ProfileEditContent() {
  const session = await requireUser();
  const db = await getDb();

  const userIdStr = session.user.id;
  const userObjId = ObjectId.isValid(userIdStr) ? new ObjectId(userIdStr) : null;

  const existingProfile = await db.collection<Profile>("profiles").findOne({
    $or: [
      { userId: userIdStr },
      ...(userObjId ? [{ userId: userObjId as unknown as string }] : []),
    ],
  });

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
        {/* Top Back Link */}
        <div className="mb-6">
          <Link href="/dashboard">
            <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground hover:text-foreground">
              <ArrowLeft className="w-4 h-4" />
              Back to Dashboard
            </Button>
          </Link>
        </div>

        <ProfileWizard
          mode="edit"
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

function ProfileEditSkeleton() {
  return (
    <PageContainer size="lg" className="py-8 md:py-12">
      <div className="space-y-6">
        <Skeleton className="h-9 w-36 rounded-lg" />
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

export default function ProfileEditPage() {
  return (
    <React.Suspense fallback={<ProfileEditSkeleton />}>
      <ProfileEditContent />
    </React.Suspense>
  );
}
