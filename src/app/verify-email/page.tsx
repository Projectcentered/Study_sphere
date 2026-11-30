"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { MailCheck, ArrowRight, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { sendVerificationEmail } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const emailParam = searchParams.get("email") || "";

  const [cooldown, setCooldown] = React.useState(0);
  const [isResending, setIsResending] = React.useState(false);

  React.useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => setCooldown((c) => c - 1), 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  async function handleResend() {
    if (!emailParam) {
      toast.error("No email specified. Please sign in or register.");
      return;
    }

    setIsResending(true);
    try {
      const res = await sendVerificationEmail({
        email: emailParam,
        callbackURL: "/onboarding",
      });
      if (res?.error) {
        toast.error(res.error.message || "Failed to resend verification email.");
        return;
      }
      toast.success("Verification email resent!");
      setCooldown(60);
    } catch {
      toast.error("Failed to resend. Please try again shortly.");
    } finally {
      setIsResending(false);
    }
  }

  return (
    <Card className="rounded-2xl border-border/80 bg-card/95 shadow-xl p-6 sm:p-8 text-center backdrop-blur-sm">
      <CardHeader className="p-0 pb-6 flex flex-col items-center">
        <div className="size-16 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-4 ring-1 ring-primary/20">
          <MailCheck className="size-8" aria-hidden="true" />
        </div>
        <CardTitle className="text-2xl font-bold font-heading">
          Check your inbox
        </CardTitle>
        <CardDescription className="text-sm text-muted-foreground mt-1 max-w-xs leading-relaxed">
          We&apos;ve sent an activation link to verify your student email address.
        </CardDescription>
      </CardHeader>

      <CardContent className="p-0 space-y-5">
        {emailParam && (
          <div className="p-3 rounded-xl bg-secondary border border-border/80 text-sm font-mono font-medium text-foreground break-all">
            {emailParam}
          </div>
        )}

        <p className="text-xs text-muted-foreground leading-relaxed">
          Click the link in the email to activate your account. Once verified, you can sign in and set up your study profile.
        </p>

        <div className="space-y-3 pt-2">
          <Link href="/sign-in" className="block w-full">
            <Button className="w-full min-h-[44px] primary-glow font-semibold">
              Back to Sign In
              <ArrowRight className="size-4 ml-1.5" />
            </Button>
          </Link>

          {emailParam && (
            <Button
              type="button"
              variant="outline"
              onClick={handleResend}
              disabled={cooldown > 0 || isResending}
              className="w-full min-h-[44px]"
            >
              <RefreshCw className="size-4 mr-2" />
              {cooldown > 0
                ? `Resend in ${cooldown}s`
                : "Resend email"}
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export default function VerifyEmailPage() {
  return (
    <div className="flex-1 flex items-center justify-center py-16 px-4 sm:px-6 lg:px-8 gradient-mesh">
      <div className="w-full max-w-md space-y-6">
        <React.Suspense
          fallback={
            <div className="h-80 rounded-2xl bg-card border border-border animate-pulse" />
          }
        >
          <VerifyEmailContent />
        </React.Suspense>
      </div>
    </div>
  );
}
