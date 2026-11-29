"use client";

import * as React from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import {
  BookOpen,
  Search,
  CalendarCheck,
  Target,
  BellRing,
  ShieldAlert,
  ArrowRight,
  Clock,
  Sparkles,
  CheckCircle2,
} from "lucide-react";
import { PageContainer } from "@/components/shared/page-container";
import { SectionHeading } from "@/components/shared/section-heading";
import { MatchBadge } from "@/components/shared/match-badge";
import { TopicChip } from "@/components/shared/topic-chip";
import { LevelPill } from "@/components/shared/level-pill";
import { AvatarInitials } from "@/components/shared/avatar-initials";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export default function HomePage() {
  const prefersReduced = useReducedMotion();

  const fadeIn = {
    hidden: { opacity: 0, y: prefersReduced ? 0 : 16 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.28, ease: "easeOut" as const },
    },
  };

  return (
    <main className="w-full overflow-hidden">
      {/* 1. HERO SECTION */}
      <section className="relative pt-12 pb-20 md:pt-20 md:pb-28 border-b border-border/40">
        {/* Subtle mesh background gradient */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 overflow-hidden opacity-40 dark:opacity-25"
        >
          <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[600px] h-[400px] sm:w-[850px] sm:h-[500px] bg-gradient-to-tr from-primary/30 via-orange-500/20 to-transparent blur-3xl rounded-full" />
        </div>

        <PageContainer className="text-center max-w-4xl mx-auto flex flex-col items-center">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={fadeIn}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-medium mb-6"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Built for 18+ college & skill learners</span>
          </motion.div>

          <motion.h1
            initial="hidden"
            animate="visible"
            variants={fadeIn}
            className="font-heading font-bold text-4xl sm:text-5xl md:text-6xl tracking-tight leading-[1.08] text-foreground mb-6"
          >
            Stop studying alone. <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-orange-400">
              Find your study partner.
            </span>
          </motion.h1>

          <motion.p
            initial="hidden"
            animate="visible"
            variants={fadeIn}
            className="text-base sm:text-lg md:text-xl text-muted-foreground max-w-2xl leading-relaxed mb-8"
          >
            Match with peers learning the exact same skills at your level. Set your
            schedule, compare free time, and study together consistently.
          </motion.p>

          <motion.div
            initial="hidden"
            animate="visible"
            variants={fadeIn}
            className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 w-full sm:w-auto"
          >
            <Link href="/sign-up">
              <Button
                size="lg"
                className="w-full sm:w-auto bg-primary hover:bg-primary-hover text-primary-foreground font-semibold h-12 px-7 rounded-xl shadow-sm hover:shadow-orange-500/20"
              >
                Create your profile
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
            <a href="#how-it-works">
              <Button
                variant="outline"
                size="lg"
                className="w-full sm:w-auto h-12 px-7 rounded-xl border-border/80 hover:bg-muted/50"
              >
                See how it works
              </Button>
            </a>
          </motion.div>
        </PageContainer>
      </section>

      {/* 2. HOW IT WORKS */}
      <section id="how-it-works" className="py-20 md:py-28 bg-muted/20">
        <PageContainer>
          <div className="text-center max-w-2xl mx-auto mb-16">
            <SectionHeading
              title="How StudySphere Works"
              subtitle="Three simple steps from studying alone to consistent progress with a peer."
              align="center"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            {/* Step 1 */}
            <Card className="rounded-2xl border-border/60 bg-card p-6 shadow-sm flex flex-col justify-between hover:-translate-y-0.5 transition-transform duration-200">
              <div>
                <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-5 font-heading font-bold text-lg">
                  <BookOpen className="w-6 h-6" />
                </div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs font-mono font-bold text-primary">STEP 01</span>
                </div>
                <h3 className="font-heading font-bold text-xl text-foreground mb-2">
                  Set your topics
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Choose what you are learning, your current skill level, and when you are free each week.
                </p>
              </div>
            </Card>

            {/* Step 2 */}
            <Card className="rounded-2xl border-border/60 bg-card p-6 shadow-sm flex flex-col justify-between hover:-translate-y-0.5 transition-transform duration-200">
              <div>
                <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-5 font-heading font-bold text-lg">
                  <Search className="w-6 h-6" />
                </div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs font-mono font-bold text-primary">STEP 02</span>
                </div>
                <h3 className="font-heading font-bold text-xl text-foreground mb-2">
                  Find a peer
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Browse verified students scored by topic similarity, level match, and overlapping free slots.
                </p>
              </div>
            </Card>

            {/* Step 3 */}
            <Card className="rounded-2xl border-border/60 bg-card p-6 shadow-sm flex flex-col justify-between hover:-translate-y-0.5 transition-transform duration-200">
              <div>
                <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-5 font-heading font-bold text-lg">
                  <CalendarCheck className="w-6 h-6" />
                </div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs font-mono font-bold text-primary">STEP 03</span>
                </div>
                <h3 className="font-heading font-bold text-xl text-foreground mb-2">
                  Study together
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Send a study request. Once accepted, unlock private 1-on-1 chat and plan recurring weekly study sessions.
                </p>
              </div>
            </Card>
          </div>
        </PageContainer>
      </section>

      {/* 3. WHY STUDYSPHERE */}
      <section className="py-20 md:py-28">
        <PageContainer>
          <div className="text-center max-w-2xl mx-auto mb-16">
            <SectionHeading
              title="Why StudySphere"
              subtitle="Built specifically for students tired of dead Discord servers and chaotic WhatsApp groups."
              align="center"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            <Card className="rounded-2xl border-border/60 bg-card p-6 flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-lg bg-orange-500/10 text-orange-500 flex items-center justify-center mb-4">
                  <Target className="w-5 h-5" />
                </div>
                <h3 className="font-heading font-semibold text-lg text-foreground mb-2">
                  Partner for your exact topic
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Skip the guessing. Match directly with someone studying JavaScript, DSA, or Python at your level.
                </p>
              </div>
            </Card>

            <Card className="rounded-2xl border-border/60 bg-card p-6 flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center mb-4">
                  <BellRing className="w-5 h-5" />
                </div>
                <h3 className="font-heading font-semibold text-lg text-foreground mb-2">
                  Weekly sessions with reminders
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Lock in recurring weekly times. Automatic email reminders ensure you and your partner actually show up.
                </p>
              </div>
            </Card>

            <Card className="rounded-2xl border-border/60 bg-card p-6 flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-lg bg-emerald-500/10 text-emerald-500 flex items-center justify-center mb-4">
                  <ShieldAlert className="w-5 h-5" />
                </div>
                <h3 className="font-heading font-semibold text-lg text-foreground mb-2">
                  Student-only, safe space
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Strictly 18+ verified accounts. Clear report and block mechanisms keep study discussions focused and safe.
                </p>
              </div>
            </Card>
          </div>
        </PageContainer>
      </section>

      {/* 4. SAMPLE PEER CARD (Clearly labelled Example) */}
      <section className="py-16 md:py-24 bg-muted/20 border-y border-border/40">
        <PageContainer>
          <div className="max-w-2xl mx-auto text-center mb-10">
            <Badge variant="outline" className="border-primary/40 text-primary mb-3 font-mono text-xs">
              LIVE PREVIEW
            </Badge>
            <h2 className="font-heading font-bold text-2xl sm:text-3xl text-foreground mb-2">
              See what a study match looks like
            </h2>
            <p className="text-sm text-muted-foreground">
              Every peer card gives you transparent compatibility metrics before you send a request.
            </p>
          </div>

          <div className="max-w-lg mx-auto">
            {/* Example Card with clear watermark/badge */}
            <div className="relative">
              <div className="absolute -top-3 right-4 z-10">
                <Badge className="bg-primary text-primary-foreground font-semibold text-xs shadow-sm uppercase tracking-wider">
                  Example
                </Badge>
              </div>

              <Card className="rounded-2xl border-border bg-card p-6 shadow-md transition-all">
                <CardContent className="p-0 space-y-5">
                  {/* Top user row */}
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <AvatarInitials name="Diya Patel" className="h-12 w-12 text-base" />
                      <div>
                        <h4 className="font-heading font-bold text-base text-foreground">
                          Diya Patel
                        </h4>
                        <p className="text-xs text-muted-foreground">
                          BITS Pilani • Learning a skill
                        </p>
                      </div>
                    </div>
                    <MatchBadge score={88} bucket="Great Match" />
                  </div>

                  {/* Topics row */}
                  <div>
                    <div className="text-xs font-medium text-muted-foreground mb-1.5 flex items-center gap-1.5">
                      <span>Shared Topic:</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <TopicChip topic="JavaScript" />
                      <LevelPill level="beginner" />
                      <span className="text-xs text-muted-foreground flex items-center gap-1">
                        <Clock className="w-3 h-3 text-muted-foreground" />
                        20 days studying
                      </span>
                    </div>
                  </div>

                  {/* Availability overlap */}
                  <div>
                    <div className="text-xs font-medium text-muted-foreground mb-1.5">
                      Overlapping Availability:
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      <Badge variant="secondary" className="text-xs font-normal">
                        Mon • morning
                      </Badge>
                      <Badge variant="secondary" className="text-xs font-normal">
                        Wed • evening
                      </Badge>
                    </div>
                  </div>

                  {/* Bio */}
                  <p className="text-xs text-muted-foreground leading-relaxed italic bg-muted/40 p-3 rounded-xl border border-border/40">
                    &ldquo;Building full-stack projects in React & Node. Looking for someone to solve daily coding challenges with!&rdquo;
                  </p>

                  {/* Action preview */}
                  <div className="pt-2 border-t border-border/50 flex items-center justify-between text-xs text-muted-foreground">
                    <span className="flex items-center gap-1 text-emerald-500 font-medium">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Verified student
                    </span>
                    <Button size="sm" className="h-8 text-xs font-medium rounded-lg" disabled>
                      Send Study Request
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </PageContainer>
      </section>

      {/* 5. FAQ SECTION */}
      <section className="py-20 md:py-28">
        <PageContainer className="max-w-3xl mx-auto">
          <div className="text-center mb-12">
            <SectionHeading
              title="Frequently Asked Questions"
              subtitle="Everything you need to know about joining StudySphere."
              align="center"
            />
          </div>

          <Accordion type="single" collapsible className="w-full">
            <AccordionItem value="faq-1">
              <AccordionTrigger className="text-base">
                Is StudySphere free to use?
              </AccordionTrigger>
              <AccordionContent>
                Yes, StudySphere is completely free for college students and independent learners. There are no fees or paywalls.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="faq-2">
              <AccordionTrigger className="text-base">
                Who can join StudySphere?
              </AccordionTrigger>
              <AccordionContent>
                Any learner aged 18 or older. Our platform is tailored specifically for college students and adult self-directed learners who want structured accountability.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="faq-3">
              <AccordionTrigger className="text-base">
                How does study partner matching work?
              </AccordionTrigger>
              <AccordionContent>
                We compute a rule-based compatibility score out of 100 based on shared topics (35 pts), skill level closeness (20 pts), days studying consistency (15 pts), overlapping free availability slots (20 pts), and study goals (10 pts).
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="faq-4">
              <AccordionTrigger className="text-base">
                Is my personal data safe?
              </AccordionTrigger>
              <AccordionContent>
                Yes. Your date of birth is kept strictly private and used only for the 18+ eligibility requirement. We never sell your data, and direct chats only open after both peers mutually accept a study request.
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </PageContainer>
      </section>

      {/* 6. FINAL CALL TO ACTION */}
      <section className="py-16 md:py-20 border-t border-border/40 bg-gradient-to-b from-transparent to-primary/5">
        <PageContainer className="text-center max-w-2xl mx-auto">
          <h2 className="font-heading font-bold text-3xl sm:text-4xl text-foreground mb-4">
            Ready to find your study partner?
          </h2>
          <p className="text-base text-muted-foreground mb-8">
            Create your profile in 2 minutes, pick your topics, and find peers who share your goals.
          </p>
          <Link href="/sign-up">
            <Button
              size="lg"
              className="bg-primary hover:bg-primary-hover text-primary-foreground font-semibold h-12 px-8 rounded-xl shadow-md hover:shadow-orange-500/20"
            >
              Get Started Free
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
        </PageContainer>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/60 bg-card/40 py-8 px-4 sm:px-6">
        <PageContainer size="lg" className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
          <p>© 2026 StudySphere. A student learning project.</p>
          <div className="flex items-center gap-6">
            <Link href="/guidelines" className="hover:text-foreground transition-colors">
              Community Guidelines
            </Link>
            <Link href="/privacy" className="hover:text-foreground transition-colors">
              Privacy Notice
            </Link>
          </div>
        </PageContainer>
      </footer>
    </main>
  );
}
