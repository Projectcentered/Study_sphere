import Link from "next/link";
import { ArrowRight, Users, Sparkles, Shield, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PageContainer } from "@/components/shared/page-container";
import { MatchBadge } from "@/components/shared/match-badge";
import { TopicChip } from "@/components/shared/topic-chip";

export default function Home() {
  return (
    <main className="min-h-[calc(100vh-4rem)] flex flex-col justify-between">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-20 md:pt-20 md:pb-32 gradient-mesh border-b border-border/60">
        <PageContainer>
          <div className="flex flex-col items-center text-center max-w-4xl mx-auto space-y-6">
            <div className="inline-flex items-center gap-2">
              <Badge variant="outline" className="px-3 py-1 border-primary/40 text-primary text-xs font-semibold gap-1.5">
                <Sparkles className="size-3.5" />
                Designed for College Students & Skill Learners
              </Badge>
            </div>

            <h1 className="text-hero text-foreground">
              Stop Studying Alone. <br />
              <span className="text-primary">Find Your Skill Match.</span>
            </h1>

            <p className="text-base sm:text-xl text-muted-foreground max-w-2xl leading-relaxed">
              Find peers who are learning the same skill, at your experience level, with matched weekly study slots. Zero distractions, no infinite feeds.
            </p>

            <div className="flex flex-col sm:flex-row items-center gap-3.5 pt-4 w-full sm:w-auto">
              <Link href="/sign-up" className="w-full sm:w-auto">
                <Button size="lg" className="w-full sm:w-auto primary-glow">
                  Find a Study Partner
                  <ArrowRight className="size-4 ml-1" />
                </Button>
              </Link>
              <Link href="/design" className="w-full sm:w-auto">
                <Button variant="outline" size="lg" className="w-full sm:w-auto">
                  View Design System (/design)
                </Button>
              </Link>
            </div>

            {/* Quick Demo Preview Card */}
            <div className="pt-10 w-full max-w-lg">
              <Card className="rounded-2xl p-5 border border-border/80 bg-card/90 shadow-lg text-left backdrop-blur-sm">
                <div className="flex items-center justify-between gap-3 mb-3">
                  <div className="flex items-center gap-2.5">
                    <div className="size-10 rounded-full bg-primary/15 text-primary flex items-center justify-center font-bold text-sm">
                      AS
                    </div>
                    <div>
                      <p className="text-sm font-bold text-foreground">Aarav Sharma</p>
                      <p className="text-xs text-muted-foreground">DTU · 2nd Year</p>
                    </div>
                  </div>
                  <MatchBadge bucket="Great Match" score={92} size="sm" />
                </div>
                <div className="flex flex-wrap gap-2 mb-3">
                  <TopicChip topic="DSA" level="intermediate" daysStudying={45} />
                  <TopicChip topic="JavaScript" level="beginner" />
                </div>
                <div className="flex items-center justify-between text-xs text-muted-foreground pt-2 border-t border-border/60">
                  <span className="flex items-center gap-1">
                    <Clock className="size-3.5 text-primary" /> Evening & Night slots
                  </span>
                  <span className="text-primary font-medium">Goal: Skill & Interview prep</span>
                </div>
              </Card>
            </div>
          </div>
        </PageContainer>
      </section>

      {/* Feature Highlights Grid */}
      <section className="py-16 sm:py-20 bg-background">
        <PageContainer>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="p-6 rounded-2xl border border-border/80 bg-card">
              <div className="size-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-4">
                <Users className="size-6" />
              </div>
              <h3 className="font-heading text-lg font-bold mb-2">Smart Study Match Score</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                A rule-based 0-100 score pairing you by shared topics, skill levels, days studying, availability, and study goals.
              </p>
            </Card>

            <Card className="p-6 rounded-2xl border border-border/80 bg-card">
              <div className="size-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-4">
                <Clock className="size-6" />
              </div>
              <h3 className="font-heading text-lg font-bold mb-2">Weekly Repeat Sessions</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Agree on a study time, confirm slots together, and build lasting study accountability through email reminders.
              </p>
            </Card>

            <Card className="p-6 rounded-2xl border border-border/80 bg-card">
              <div className="size-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-4">
                <Shield className="size-6" />
              </div>
              <h3 className="font-heading text-lg font-bold mb-2">Safe & Verified 18+</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Adult-only student network conforming to DPDP Act principles. Instant reporting and blocking protect your space.
              </p>
            </Card>
          </div>
        </PageContainer>
      </section>
    </main>
  );
}
