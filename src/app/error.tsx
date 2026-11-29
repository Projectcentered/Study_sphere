"use client";

import * as React from "react";
import Link from "next/link";
import { AlertTriangle, RefreshCw, Home } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  React.useEffect(() => {
    // Log unexpected client error in development
    console.error("App Error Boundary caught:", error);
  }, [error]);

  return (
    <main className="min-h-[calc(100vh-4rem)] flex items-center justify-center py-16 px-4 sm:px-6">
      <div className="max-w-md w-full text-center space-y-6">
        <div className="size-20 rounded-3xl bg-destructive/10 text-destructive flex items-center justify-center mx-auto ring-1 ring-destructive/20 shadow-md">
          <AlertTriangle className="size-10" />
        </div>

        <div className="space-y-2">
          <span className="font-mono text-xs uppercase tracking-widest text-destructive font-bold">
            Unexpected Error
          </span>
          <h1 className="font-heading text-3xl font-extrabold text-foreground tracking-tight">
            Something went wrong
          </h1>
          <p className="text-sm text-muted-foreground leading-relaxed">
            An unexpected error occurred while rendering this page. You can try reloading the section or return to the home page.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Button
            onClick={() => reset()}
            className="w-full sm:w-auto rounded-xl font-bold bg-primary hover:bg-primary-hover text-primary-foreground gap-2 shadow-sm"
          >
            <RefreshCw className="size-4" />
            Try again
          </Button>

          <Link href="/" className="w-full sm:w-auto">
            <Button
              variant="outline"
              className="w-full sm:w-auto rounded-xl gap-2 font-medium"
            >
              <Home className="size-4" />
              Return Home
            </Button>
          </Link>
        </div>
      </div>
    </main>
  );
}
