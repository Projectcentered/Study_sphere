import * as React from "react";
import Link from "next/link";
import { CheckCircle2, Circle, ArrowRight, Sparkles, User, Send, Calendar } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface DashboardChecklistProps {
  profileComplete: boolean;
  hasSentRequest: boolean;
  hasScheduledSession: boolean;
}

export function DashboardChecklist({
  profileComplete,
  hasSentRequest,
  hasScheduledSession,
}: DashboardChecklistProps) {
  const steps = [
    {
      id: "profile",
      title: "Complete your study profile",
      description: "Add your skill topics, experience level, and weekly study slots to unlock matching.",
      done: profileComplete,
      href: profileComplete ? "/dashboard/profile" : "/onboarding",
      actionText: "Setup Profile",
      icon: User,
    },
    {
      id: "request",
      title: "Send your first study request",
      description: "Browse peers studying your topic, review match breakdowns, and invite a peer.",
      done: hasSentRequest,
      href: "/peers",
      actionText: "Find Peers",
      icon: Send,
    },
    {
      id: "session",
      title: "Schedule your first study session",
      description: "Open chat with your accepted peer and agree on a recurring weekly study time.",
      done: hasScheduledSession,
      href: "/chat",
      actionText: "Open Chats",
      icon: Calendar,
    },
  ];

  const pendingSteps = steps.filter((s) => !s.done);

  if (pendingSteps.length === 0) {
    return (
      <Card className="p-6 rounded-2xl border-emerald-500/30 bg-emerald-500/5 shadow-xs">
        <div className="flex items-center gap-3.5">
          <div className="size-10 rounded-xl bg-emerald-500/15 text-emerald-500 flex items-center justify-center shrink-0">
            <CheckCircle2 className="size-5" />
          </div>
          <div>
            <h3 className="font-heading font-bold text-base text-foreground flex items-center gap-2">
              All onboarding steps completed!
              <Sparkles className="size-4 text-primary" />
            </h3>
            <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
              You have an active profile, study connections, and sessions planned. Keep learning and growing!
            </p>
          </div>
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-6 rounded-2xl border-border/80 bg-card shadow-xs space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-heading font-bold text-lg text-foreground">
            Next Steps
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Follow these recommendations to get the most out of StudySphere.
          </p>
        </div>
        <span className="text-xs font-mono font-semibold text-primary px-2.5 py-1 rounded-full bg-primary/10 border border-primary/20">
          {3 - pendingSteps.length} / 3 done
        </span>
      </div>

      <div className="space-y-3 pt-1">
        {pendingSteps.map((step) => {
          const Icon = step.icon;
          return (
            <div
              key={step.id}
              className="p-4 rounded-xl border border-border/70 bg-card/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-primary/40 transition-colors"
            >
              <div className="flex items-start gap-3.5">
                <div className="size-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0 mt-0.5">
                  <Icon className="size-4" />
                </div>
                <div>
                  <h3 className="font-heading font-bold text-sm text-foreground flex items-center gap-2">
                    <Circle className="size-3 text-muted-foreground shrink-0" />
                    {step.title}
                  </h3>
                  <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed max-w-lg">
                    {step.description}
                  </p>
                </div>
              </div>

              <Link href={step.href} className="self-end sm:self-center shrink-0">
                <Button
                  size="sm"
                  className="rounded-xl font-bold bg-primary hover:bg-primary-hover text-primary-foreground text-xs gap-1.5 h-8 px-3.5 shadow-xs"
                >
                  {step.actionText}
                  <ArrowRight className="size-3.5" />
                </Button>
              </Link>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
