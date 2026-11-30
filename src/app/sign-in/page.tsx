"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { Loader2, ArrowRight, Mail } from "lucide-react";
import { signIn, sendVerificationEmail } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function SignInForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [isLoading, setIsLoading] = React.useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = React.useState(false);
  const [formError, setFormError] = React.useState<string | null>(null);

  // Email verification resend state & cooldown
  const [showResend, setShowResend] = React.useState(false);
  const [resendCooldown, setResendCooldown] = React.useState(0);
  const [isResending, setIsResending] = React.useState(false);

  const errorQuery = searchParams.get("error");
  const queryErrorMessage =
    errorQuery === "suspended"
      ? "Your account has been suspended by administration. Access denied."
      : errorQuery === "unauthorized"
      ? "You do not have administrative privileges."
      : null;

  const displayError = formError || queryErrorMessage;

  React.useEffect(() => {
    if (resendCooldown <= 0) return;
    const interval = setInterval(() => {
      setResendCooldown((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [resendCooldown]);

  async function handleSignIn(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    setShowResend(false);

    if (!email.trim() || !password) {
      setFormError("Please enter both email and password.");
      return;
    }

    setIsLoading(true);
    try {
      const res = await signIn.email({
        email: email.trim().toLowerCase(),
        password,
      });

      if (res.error) {
        const errorMsg = res.error.message || "Invalid credentials.";
        setFormError(errorMsg);

        if (
          errorMsg.toLowerCase().includes("verif") ||
          res.error.code === "EMAIL_NOT_VERIFIED"
        ) {
          setShowResend(true);
        }
        setIsLoading(false);
        return;
      }

      toast.success("Welcome back!");
      window.location.assign("/dashboard");
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Failed to sign in.";
      setFormError(msg);
      if (msg.toLowerCase().includes("verif")) {
        setShowResend(true);
      }
      setIsLoading(false);
    }
  }

  async function handleGoogleSignIn() {
    setIsGoogleLoading(true);
    setFormError(null);
    try {
      await signIn.social({
        provider: "google",
        callbackURL: "/dashboard",
      });
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : "Failed to initiate Google sign in.";
      setFormError(msg);
      setIsGoogleLoading(false);
    }
  }

  async function handleResendVerification() {
    if (!email.trim()) {
      toast.error("Please enter your email above to resend verification.");
      return;
    }

    setIsResending(true);
    try {
      await sendVerificationEmail({
        email: email.trim().toLowerCase(),
      });
      toast.success("Verification email resent! Check your inbox.");
      setResendCooldown(60);
    } catch {
      toast.error("Failed to resend verification email. Please try again.");
    } finally {
      setIsResending(false);
    }
  }

  return (
    <Card className="rounded-2xl border-border/80 bg-card/95 shadow-xl p-6 sm:p-8 backdrop-blur-sm">
      <CardHeader className="p-0 pb-6 text-center">
        <CardTitle className="text-xl">Sign in to your account</CardTitle>
        <CardDescription>
          Enter your credentials to access your study dashboard
        </CardDescription>
      </CardHeader>

      <CardContent className="p-0 space-y-5">
        {displayError && (
          <div
            role="alert"
            className="p-3.5 rounded-xl text-xs sm:text-sm bg-destructive/10 border border-destructive/25 text-destructive font-medium leading-relaxed"
          >
            {displayError}
          </div>
        )}

        {/* Google OAuth Button */}
        <Button
          type="button"
          variant="outline"
          onClick={handleGoogleSignIn}
          disabled={isLoading || isGoogleLoading}
          className="w-full min-h-[44px] flex items-center justify-center gap-2.5 font-medium border-border hover:bg-muted"
        >
          {isGoogleLoading ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <svg className="size-4" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
              />
            </svg>
          )}
          Continue with Google
        </Button>

        <div className="relative flex items-center justify-center">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-border/80" />
          </div>
          <span className="relative bg-card px-3 text-xs uppercase text-muted-foreground font-mono">
            Or sign in with email
          </span>
        </div>

        <form onSubmit={handleSignIn} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="signin-email">Email</Label>
            <Input
              id="signin-email"
              type="email"
              placeholder="name@college.edu"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={isLoading}
              required
              className="min-h-[44px]"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor="signin-password">Password</Label>
            </div>
            <Input
              id="signin-password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={isLoading}
              required
              className="min-h-[44px]"
            />
          </div>

          <Button
            type="submit"
            disabled={isLoading}
            className="w-full min-h-[44px] primary-glow mt-2 font-semibold"
          >
            {isLoading ? (
              <>
                <Loader2 className="size-4 animate-spin mr-2" />
                Signing In...
              </>
            ) : (
              <>
                Sign In
                <ArrowRight className="size-4 ml-1" />
              </>
            )}
          </Button>
        </form>

        {/* Resend Verification Email Section */}
        {showResend && (
          <div className="pt-2 text-center p-3 rounded-xl bg-muted/60 border border-border/70 space-y-2">
            <p className="text-xs text-muted-foreground flex items-center justify-center gap-1.5">
              <Mail className="size-3.5 text-primary" />
              Didn&apos;t receive the activation email?
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleResendVerification}
              disabled={resendCooldown > 0 || isResending}
              className="w-full"
            >
              {isResending ? (
                <Loader2 className="size-3.5 animate-spin mr-1.5" />
              ) : null}
              {resendCooldown > 0
                ? `Resend available in ${resendCooldown}s`
                : "Resend verification email"}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default function SignInPage() {
  return (
    <div className="flex-1 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 gradient-mesh">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <h1 className="font-heading text-3xl font-extrabold tracking-tight text-foreground">
            Welcome back to <span className="text-primary">StudySphere</span>
          </h1>
          <p className="text-sm text-muted-foreground">
            Sign in to check pending study requests and continue chatting with peers.
          </p>
        </div>

        <React.Suspense
          fallback={
            <div className="h-96 rounded-2xl bg-card border border-border animate-pulse" />
          }
        >
          <SignInForm />
        </React.Suspense>

        <p className="text-center text-sm text-muted-foreground">
          Don&apos;t have an account yet?{" "}
          <Link
            href="/sign-up"
            className="text-primary font-semibold hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded px-1"
          >
            Create account
          </Link>
        </p>
      </div>
    </div>
  );
}
