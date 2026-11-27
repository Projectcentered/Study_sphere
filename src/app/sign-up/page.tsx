"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2, ArrowRight, ShieldCheck } from "lucide-react";
import { signUp, signIn } from "@/lib/auth-client";
import { isAtLeast18 } from "@/lib/age";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function SignUpForm() {
  const router = useRouter();
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [dateOfBirth, setDateOfBirth] = React.useState("");
  const [is18Checked, setIs18Checked] = React.useState(false);

  const [isLoading, setIsLoading] = React.useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);

  async function handleSignUp(e: React.FormEvent) {
    e.preventDefault();
    setErrorMessage(null);

    if (!name.trim()) {
      setErrorMessage("Please enter your full name.");
      return;
    }
    if (!email.trim() || !email.includes("@")) {
      setErrorMessage("Please enter a valid email address.");
      return;
    }
    if (password.length < 8) {
      setErrorMessage("Password must be at least 8 characters long.");
      return;
    }
    if (!dateOfBirth) {
      setErrorMessage("Please select your date of birth.");
      return;
    }

    const parsedDob = new Date(dateOfBirth);
    if (!isAtLeast18(parsedDob)) {
      setErrorMessage(
        "You must be 18 years of age or older to register for StudySphere (DPDP Act compliance)."
      );
      return;
    }
    if (!is18Checked) {
      setErrorMessage("Please confirm that you are 18 years of age or older.");
      return;
    }

    setIsLoading(true);
    try {
      const res = await (signUp.email as unknown as (args: {
        name: string;
        email: string;
        password: string;
        dateOfBirth: Date;
      }) => Promise<{ error?: { message?: string } }>)({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        dateOfBirth: parsedDob,
      });

      if (res.error) {
        setErrorMessage(
          res.error.message || "Failed to create account. Please try again."
        );
        setIsLoading(false);
        return;
      }

      toast.success("Account created! Check your email for activation link.");
      router.push(`/verify-email?email=${encodeURIComponent(email)}`);
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "An unexpected error occurred.";
      setErrorMessage(msg);
      setIsLoading(false);
    }
  }

  async function handleGoogleSignIn() {
    setIsGoogleLoading(true);
    setErrorMessage(null);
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
      setErrorMessage(msg);
      setIsGoogleLoading(false);
    }
  }

  return (
    <Card className="rounded-2xl border-border/80 bg-card/95 shadow-xl p-6 sm:p-8 backdrop-blur-sm">
      <CardHeader className="p-0 pb-6 text-center">
        <CardTitle className="text-xl">Create your account</CardTitle>
        <CardDescription>
          Free for college students and adult skill learners (18+)
        </CardDescription>
      </CardHeader>

      <CardContent className="p-0 space-y-5">
        {errorMessage && (
          <div
            role="alert"
            className="p-3.5 rounded-xl text-xs sm:text-sm bg-destructive/10 border border-destructive/25 text-destructive font-medium leading-relaxed"
          >
            {errorMessage}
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
            Or sign up with email
          </span>
        </div>

        <form onSubmit={handleSignUp} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="signup-name">Full Name</Label>
            <Input
              id="signup-name"
              type="text"
              placeholder="e.g. Aarav Sharma"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={isLoading}
              required
              className="min-h-[44px]"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="signup-email">College / Personal Email</Label>
            <Input
              id="signup-email"
              type="email"
              placeholder="aarav@college.edu or name@gmail.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={isLoading}
              required
              className="min-h-[44px]"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="signup-password">Password (min 8 characters)</Label>
            <Input
              id="signup-password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={isLoading}
              required
              minLength={8}
              className="min-h-[44px]"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor="signup-dob">Date of Birth</Label>
              <span className="text-[11px] text-muted-foreground font-mono">
                Must be 18+
              </span>
            </div>
            <Input
              id="signup-dob"
              type="date"
              value={dateOfBirth}
              onChange={(e) => setDateOfBirth(e.target.value)}
              disabled={isLoading}
              required
              className="min-h-[44px]"
            />
            <p className="text-[11px] text-muted-foreground">
              Used strictly for age compliance. Never displayed publicly.
            </p>
          </div>

          <div className="flex items-start gap-3 pt-1">
            <input
              type="checkbox"
              id="signup-age-confirm"
              checked={is18Checked}
              onChange={(e) => setIs18Checked(e.target.checked)}
              disabled={isLoading}
              className="mt-1 size-4 rounded border-border text-primary focus:ring-primary shrink-0 cursor-pointer"
            />
            <label
              htmlFor="signup-age-confirm"
              className="text-xs text-muted-foreground leading-snug cursor-pointer select-none"
            >
              I declare and confirm that I am 18 years of age or older and agree to StudySphere&apos;s code of conduct.
            </label>
          </div>

          <Button
            type="submit"
            disabled={isLoading}
            className="w-full min-h-[44px] primary-glow mt-2 font-semibold"
          >
            {isLoading ? (
              <>
                <Loader2 className="size-4 animate-spin mr-2" />
                Creating Account...
              </>
            ) : (
              <>
                Create Account
                <ArrowRight className="size-4 ml-1" />
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

export default function SignUpPage() {
  return (
    <div className="flex-1 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 gradient-mesh">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <h1 className="font-heading text-3xl font-extrabold tracking-tight text-foreground">
            Join <span className="text-primary">StudySphere</span>
          </h1>
          <p className="text-sm text-muted-foreground">
            Find college peers learning the exact same skills at your level.
          </p>
        </div>

        <React.Suspense
          fallback={
            <div className="h-[520px] rounded-2xl bg-card border border-border animate-pulse" />
          }
        >
          <SignUpForm />
        </React.Suspense>

        <p className="text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link
            href="/sign-in"
            className="text-primary font-semibold hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded px-1"
          >
            Sign In
          </Link>
        </p>

        <div className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
          <ShieldCheck className="size-4 text-emerald-500" />
          <span>DPDP Act 2023 Compliant · 18+ Adults Only</span>
        </div>
      </div>
    </div>
  );
}
