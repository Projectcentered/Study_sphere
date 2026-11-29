import * as React from "react";
import { Metadata } from "next";
import Link from "next/link";
import { Shield, HeartHandshake, EyeOff, AlertTriangle, UserCheck, Flag, ArrowRight } from "lucide-react";
import { PageContainer } from "@/components/shared/page-container";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Community Guidelines | StudySphere",
  description: "Rules for a safe, respectful, and focused peer learning environment.",
};

export default function GuidelinesPage() {
  const rules = [
    {
      icon: HeartHandshake,
      title: "1. Be Respectful and Supportive",
      description:
        "StudySphere is built for learners. Treat every study peer with patience and encouragement, regardless of their background or current skill level. Constructive feedback is welcome; condescending behavior is not.",
    },
    {
      icon: AlertTriangle,
      title: "2. Zero Tolerance for Harassment",
      description:
        "Bullying, hate speech, sexual advances, discrimination, intimidation, or aggressive behavior will result in an immediate and permanent account suspension.",
    },
    {
      icon: EyeOff,
      title: "3. Protect Privacy and Personal Data",
      description:
        "Never share another member's contact information, phone number, address, or private conversations without their explicit consent. Keep communications centered on study and topic collaboration.",
    },
    {
      icon: Shield,
      title: "4. No Spam or Commercial Solicitation",
      description:
        "Do not use StudySphere to advertise paid tutoring, promote external services, sell courses, or send unsolicited promotional messages.",
    },
    {
      icon: UserCheck,
      title: "5. Adults Only (18+)",
      description:
        "StudySphere is strictly intended for learners aged 18 and older. Profiles representing minors under 18 will be suspended.",
    },
    {
      icon: Flag,
      title: "6. How to Report and Block",
      description:
        "If someone makes you uncomfortable or violates these rules, use the 'Report Peer' or 'Block Peer' buttons on their profile card or inside your chat. Reports are reviewed by administrators.",
    },
  ];

  return (
    <main className="min-h-[calc(100vh-4rem)] py-12 px-4 sm:px-6">
      <PageContainer size="default" className="space-y-8">
        <div className="text-center space-y-3">
          <div className="inline-flex size-12 rounded-2xl bg-primary/10 text-primary items-center justify-center ring-1 ring-primary/20 mb-2">
            <Shield className="size-6" />
          </div>
          <h1 className="font-heading text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight">
            Community Guidelines
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground max-w-xl mx-auto leading-relaxed">
            Our rules are simple: be honest, be kind, respect your peers, and stay focused on collaborative learning.
          </p>
        </div>

        <div className="space-y-4 pt-4">
          {rules.map((rule, idx) => {
            const Icon = rule.icon;
            return (
              <Card
                key={idx}
                className="p-5 sm:p-6 rounded-2xl border-border/80 bg-card hover:border-primary/30 transition-colors shadow-xs"
              >
                <div className="flex items-start gap-4">
                  <div className="size-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0 mt-0.5">
                    <Icon className="size-5" />
                  </div>
                  <div className="space-y-1.5 min-w-0">
                    <h2 className="font-heading font-bold text-base sm:text-lg text-foreground">
                      {rule.title}
                    </h2>
                    <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                      {rule.description}
                    </p>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>

        <div className="p-6 rounded-2xl bg-muted/40 border border-border/70 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-center sm:text-left">
            <h3 className="font-heading font-bold text-base text-foreground">
              Questions or safety concerns?
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              Read our privacy notice or find study partners who share your goals.
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <Link href="/privacy">
              <Button variant="outline" size="sm" className="rounded-xl">
                Privacy Notice
              </Button>
            </Link>
            <Link href="/peers">
              <Button size="sm" className="rounded-xl font-bold bg-primary hover:bg-primary-hover text-primary-foreground gap-1.5">
                Find Peers
                <ArrowRight className="size-4" />
              </Button>
            </Link>
          </div>
        </div>
      </PageContainer>
    </main>
  );
}
