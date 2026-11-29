import * as React from "react";
import Link from "next/link";
import { Compass, ArrowRight, Home, Users } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="min-h-[calc(100vh-4rem)] flex items-center justify-center py-16 px-4 sm:px-6">
      <div className="max-w-md w-full text-center space-y-6">
        <div className="size-20 rounded-3xl bg-primary/10 text-primary flex items-center justify-center mx-auto ring-1 ring-primary/20 shadow-md">
          <Compass className="size-10 animate-spin [animation-duration:8s]" />
        </div>

        <div className="space-y-2">
          <span className="font-mono text-xs uppercase tracking-widest text-primary font-bold">
            Error 404
          </span>
          <h1 className="font-heading text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight">
            Page not found
          </h1>
          <p className="text-sm text-muted-foreground leading-relaxed">
            The page you are looking for doesn&apos;t exist, has been moved, or is temporarily unavailable. Let&apos;s get you back on track.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Link href="/" className="w-full sm:w-auto">
            <Button
              variant="outline"
              className="w-full sm:w-auto rounded-xl gap-2 font-medium"
            >
              <Home className="size-4" />
              Return Home
            </Button>
          </Link>
          <Link href="/peers" className="w-full sm:w-auto">
            <Button
              className="w-full sm:w-auto rounded-xl font-bold bg-primary hover:bg-primary-hover text-primary-foreground gap-2 shadow-sm"
            >
              <Users className="size-4" />
              Find Peers
              <ArrowRight className="size-4" />
            </Button>
          </Link>
        </div>
      </div>
    </main>
  );
}
