"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2, ArrowRight, ShieldAlert } from "lucide-react";
import { useSession } from "@/lib/auth-client";
import { isAtLeast18 } from "@/lib/age";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function ConfirmDobForm() {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  const [dateOfBirth, setDateOfBirth] = React.useState("");
  const [is18Checked, setIs18Checked] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);

  // If user already has dateOfBirth, redirect to dashboard
  React.useEffect(() => {
    if (session?.user) {
      const userDob = (session.user as unknown as { dateOfBirth?: string | Date })
        .dateOfBirth;
      if (userDob) {
        router.replace("/dashboard");
      }
    }
  }, [session, router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMessage(null);

    if (!dateOfBirth) {
      setErrorMessage("Please enter your date of birth.");
      return;
    }

    const parsedDob = new Date(dateOfBirth);
    if (!isAtLeast18(parsedDob)) {
      setErrorMessage(
        "You must be 18 years of age or older to use StudySphere (DPDP Act compliance)."
      );
      return;
    }

    if (!is18Checked) {
      setErrorMessage("Please confirm that you are 18 years of age or older.");
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch("/api/user/confirm-dob", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dateOfBirth }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMessage(data.error || "Failed to confirm date of birth.");
        setIsLoading(false);
        return;
      }

      toast.success("Age confirmed! Welcome to StudySphere.");
      router.push("/dashboard");
    } catch {
      setErrorMessage("Network error. Please try again.");
      setIsLoading(false);
    }
  }

  if (isPending) {
    return (
      <div className="flex-1 flex items-center justify-center p-6">
        <Loader2 className="size-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <Card className="rounded-2xl border-border/80 bg-card/95 shadow-xl p-6 sm:p-8 backdrop-blur-sm">
      <CardHeader className="p-0 pb-6 text-center flex flex-col items-center">
        <div className="size-14 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center mb-4 ring-1 ring-amber-500/20">
          <ShieldAlert className="size-7" />
        </div>
        <CardTitle className="text-xl font-bold font-heading">
          Confirm your date of birth
        </CardTitle>
        <CardDescription className="text-sm text-muted-foreground mt-1 max-w-xs leading-relaxed">
          Google does not share your birthday. To comply with the DPDP Act, all StudySphere members must self-declare age 18+.
        </CardDescription>
      </CardHeader>

      <CardContent className="p-0 space-y-5">
        {session?.user && (
          <div className="p-3 rounded-xl bg-secondary text-xs text-muted-foreground space-y-0.5 border border-border/60">
            <p className="font-semibold text-foreground">
              Signed in as: {session.user.name || session.user.email}
            </p>
            <p className="font-mono">{session.user.email}</p>
          </div>
        )}

        {errorMessage && (
          <div
            role="alert"
            className="p-3.5 rounded-xl text-xs sm:text-sm bg-destructive/10 border border-destructive/25 text-destructive font-medium leading-relaxed"
          >
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="confirm-dob">Date of Birth</Label>
            <Input
              id="confirm-dob"
              type="date"
              value={dateOfBirth}
              onChange={(e) => setDateOfBirth(e.target.value)}
              disabled={isLoading}
              required
              className="min-h-[44px]"
            />
            <p className="text-[11px] text-muted-foreground">
              Your birthdate is private and never shared on your profile.
            </p>
          </div>

          <div className="flex items-start gap-3 pt-1">
            <input
              type="checkbox"
              id="confirm-age-checkbox"
              checked={is18Checked}
              onChange={(e) => setIs18Checked(e.target.checked)}
              disabled={isLoading}
              className="mt-1 size-4 rounded border-border text-primary focus:ring-primary shrink-0 cursor-pointer"
            />
            <label
              htmlFor="confirm-age-checkbox"
              className="text-xs text-muted-foreground leading-snug cursor-pointer select-none"
            >
              I declare and confirm that I am 18 years of age or older.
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
                Verifying Age...
              </>
            ) : (
              <>
                Confirm & Proceed
                <ArrowRight className="size-4 ml-1" />
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

export default function ConfirmDobPage() {
  return (
    <div className="flex-1 flex items-center justify-center py-16 px-4 sm:px-6 lg:px-8 gradient-mesh">
      <div className="w-full max-w-md space-y-6">
        <React.Suspense
          fallback={
            <div className="h-96 rounded-2xl bg-card border border-border animate-pulse" />
          }
        >
          <ConfirmDobForm />
        </React.Suspense>
      </div>
    </div>
  );
}
