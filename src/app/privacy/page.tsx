import * as React from "react";
import { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck, Info, Trash2, ArrowRight } from "lucide-react";
import { PageContainer } from "@/components/shared/page-container";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Privacy Notice | StudySphere",
  description: "How StudySphere handles your information with care and transparency.",
};

export default function PrivacyPage() {
  return (
    <main className="min-h-[calc(100vh-4rem)] py-12 px-4 sm:px-6">
      <PageContainer size="default" className="space-y-8">
        <div className="text-center space-y-3">
          <div className="inline-flex size-12 rounded-2xl bg-primary/10 text-primary items-center justify-center ring-1 ring-primary/20 mb-2">
            <ShieldCheck className="size-6" />
          </div>
          <h1 className="font-heading text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight">
            Privacy Notice
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground max-w-xl mx-auto leading-relaxed">
            Plain language, zero jargon. We collect only what is necessary to connect you with study peers.
          </p>
        </div>

        {/* Student Project Notice */}
        <div className="p-4 sm:p-5 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-start gap-3.5">
          <Info className="size-5 text-amber-500 shrink-0 mt-0.5" />
          <div className="text-xs sm:text-sm text-foreground/90 space-y-1">
            <p className="font-bold text-amber-500">Notice: Student Project</p>
            <p className="leading-relaxed text-muted-foreground">
              StudySphere is an educational prototype developed by college students for collaborative peer study. We do not claim any formal statutory or third-party legal compliance certifications (such as GDPR or HIPAA) that have not been independently certified. We commit to minimal data collection and honest engineering.
            </p>
          </div>
        </div>

        <div className="space-y-6 pt-2">
          {/* Section 1: What We Collect */}
          <Card className="p-6 rounded-2xl border-border/80 bg-card space-y-3 shadow-xs">
            <h2 className="font-heading font-bold text-lg text-foreground">
              1. What We Collect
            </h2>
            <ul className="space-y-2.5 text-xs sm:text-sm text-muted-foreground list-disc list-inside leading-relaxed">
              <li>
                <strong className="text-foreground">Basic Account Info:</strong> Your name and email address when you register.
              </li>
              <li>
                <strong className="text-foreground">Date of Birth (Strictly Private):</strong> We ask for your birth date exclusively on the server to verify you are 18 or older.{" "}
                <span className="text-foreground font-semibold underline decoration-primary">
                  Your date of birth is never visible to other learners, peers, or on your public profile.
                </span>
              </li>
              <li>
                <strong className="text-foreground">Study Profile:</strong> The skill topics you are studying, your self-declared proficiency levels, the date you started studying each skill, your weekly available time slots, study goals, and optional bio/institution.
              </li>
              <li>
                <strong className="text-foreground">Direct Messages:</strong> Plain-text messages exchanged between you and your study partners after an invitation is accepted.
              </li>
            </ul>
          </Card>

          {/* Section 2: Why We Collect It */}
          <Card className="p-6 rounded-2xl border-border/80 bg-card space-y-3 shadow-xs">
            <h2 className="font-heading font-bold text-lg text-foreground">
              2. Why We Collect It
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
              We collect this information strictly to provide the core service:
            </p>
            <ul className="space-y-2 text-xs sm:text-sm text-muted-foreground list-disc list-inside leading-relaxed">
              <li>To compute transparent Study Match compatibility scores with other students.</li>
              <li>To help you discover study partners with overlapping free times and shared learning goals.</li>
              <li>To send essential account verification and study session reminder emails.</li>
            </ul>
          </Card>

          {/* Section 3: Adults Only (18+) */}
          <Card className="p-6 rounded-2xl border-border/80 bg-card space-y-3 shadow-xs">
            <h2 className="font-heading font-bold text-lg text-foreground">
              3. Adults Only (18+)
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
              StudySphere is designed exclusively for college students and adult learners aged 18 and older. We enforce a server-side age check on registration. Accounts belonging to users under 18 will be suspended.
            </p>
          </Card>

          {/* Section 4: Delete Your Account */}
          <Card className="p-6 rounded-2xl border-border/80 bg-card space-y-3 shadow-xs">
            <div className="flex items-center gap-2.5">
              <Trash2 className="size-5 text-destructive shrink-0" />
              <h2 className="font-heading font-bold text-lg text-foreground">
                4. How to Delete Your Account
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
              You maintain complete control over your data. You can permanently delete your account at any time with a single click:
            </p>
            <p className="text-xs sm:text-sm text-foreground/90 font-medium">
              Navigate to <Link href="/dashboard/settings" className="text-primary underline">Dashboard &gt; Settings</Link> and select &ldquo;Delete my account&rdquo;.
            </p>
            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
              Upon confirmation, your profile, study requests, chat messages, scheduled sessions, blocks, reports, and authentication credentials will be permanently erased from our database.
            </p>
          </Card>
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-border/60">
          <Link href="/guidelines">
            <Button variant="outline" size="sm" className="rounded-xl">
              Community Guidelines
            </Button>
          </Link>
          <Link href="/peers">
            <Button size="sm" className="rounded-xl font-bold bg-primary hover:bg-primary-hover text-primary-foreground gap-1.5">
              Find Study Peers
              <ArrowRight className="size-4" />
            </Button>
          </Link>
        </div>
      </PageContainer>
    </main>
  );
}
