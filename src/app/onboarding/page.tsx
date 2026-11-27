import * as React from "react";
import Link from "next/link";
import { requireUser } from "@/lib/session";
import { PageContainer } from "@/components/shared/page-container";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowRight, BookOpen } from "lucide-react";

async function OnboardingContent() {
  const session = await requireUser();

  return (
    <main className="min-h-[calc(100vh-4rem)] py-12">
      <PageContainer size="sm">
        <Card className="rounded-2xl border-border/80 bg-card p-6 sm:p-8">
          <CardHeader className="p-0 pb-6 text-center flex flex-col items-center">
            <div className="size-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-4 ring-1 ring-primary/20">
              <BookOpen className="size-7" />
            </div>
            <CardTitle className="text-2xl font-bold font-heading">
              Study Profile Setup
            </CardTitle>
            <CardDescription className="text-sm text-muted-foreground mt-1 max-w-sm">
              Hello {session.user.name || "Learner"}! Tell us which skill you want to learn so we can match you with the right study partner.
            </CardDescription>
          </CardHeader>

          <CardContent className="p-0 space-y-6 text-center">
            <div className="p-4 rounded-xl bg-secondary/80 border border-border/70 text-sm text-muted-foreground leading-relaxed">
              Full study profile onboarding wizard (Topics, Level, Days studying, Availability & Goals) will be configured in the next step.
            </div>

            <Link href="/dashboard">
              <Button className="min-h-[44px] primary-glow">
                Go to Dashboard
                <ArrowRight className="size-4 ml-1.5" />
              </Button>
            </Link>
          </CardContent>
        </Card>
      </PageContainer>
    </main>
  );
}

function OnboardingSkeleton() {
  return (
    <PageContainer size="sm" className="py-12">
      <div className="rounded-2xl border border-border bg-card p-8 space-y-6 text-center">
        <Skeleton className="size-14 rounded-2xl mx-auto" />
        <Skeleton className="h-8 w-48 mx-auto" />
        <Skeleton className="h-4 w-72 mx-auto" />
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
