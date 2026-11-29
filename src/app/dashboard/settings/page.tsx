"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Trash2,
  Ban,
  BookOpen,
  ArrowRight,
  Loader2,
  ShieldAlert,
  ArrowLeft,
  Mail,
  User,
} from "lucide-react";
import { toast } from "sonner";
import { useSession, signOut } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";

export default function SettingsPage() {
  const router = useRouter();
  const { data: session } = useSession();
  const user = session?.user;

  const [deleteModalOpen, setDeleteModalOpen] = React.useState(false);
  const [isDeleting, setIsDeleting] = React.useState(false);

  const handleDeleteAccount = async () => {
    setIsDeleting(true);
    try {
      const res = await fetch("/api/user/account", {
        method: "DELETE",
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to delete account");
      }

      await signOut();
      toast.success("Your account and data have been permanently deleted.");
      router.push("/sign-in");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to delete account");
      setIsDeleting(false);
    }
  };

  return (
    <main className="min-h-[calc(100vh-4rem)] max-w-4xl mx-auto py-8 px-4 sm:px-6 space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/dashboard">
          <Button
            variant="ghost"
            size="icon"
            className="rounded-xl size-9 text-muted-foreground hover:text-foreground"
            aria-label="Back to dashboard"
          >
            <ArrowLeft className="size-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl sm:text-3xl font-heading font-bold text-foreground">
            Account Settings
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Manage your credentials, safety preferences, and privacy controls.
          </p>
        </div>
      </div>

      {/* Account Info Card */}
      <Card className="p-6 rounded-2xl border-border/80 bg-card space-y-4">
        <div className="flex items-center gap-3">
          <div className="size-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
            <User className="size-5" />
          </div>
          <div>
            <h2 className="font-heading font-bold text-base text-foreground">
              Account Overview
            </h2>
            <p className="text-xs text-muted-foreground">
              Basic account credentials connected to StudySphere.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          <div className="p-3.5 rounded-xl bg-muted/40 border border-border/60">
            <span className="text-xs text-muted-foreground block font-medium">Name:</span>
            <span className="text-sm font-bold text-foreground">{user?.name || "Student"}</span>
          </div>
          <div className="p-3.5 rounded-xl bg-muted/40 border border-border/60">
            <span className="text-xs text-muted-foreground block font-medium flex items-center gap-1">
              <Mail className="size-3" /> Email:
            </span>
            <span className="text-sm font-mono text-foreground truncate block">{user?.email || "—"}</span>
          </div>
        </div>
      </Card>

      {/* Quick Navigation Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Card className="p-5 rounded-2xl border-border/80 bg-card hover:border-primary/40 transition-colors flex flex-col justify-between">
          <div className="space-y-2 mb-4">
            <div className="size-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
              <BookOpen className="size-4" />
            </div>
            <h3 className="font-heading font-bold text-base text-foreground">
              Study Profile
            </h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Edit your selected skill topics, proficiency levels, and weekly availability slots.
            </p>
          </div>
          <Link href="/dashboard/profile">
            <Button variant="outline" size="sm" className="w-full rounded-xl gap-1.5 text-xs">
              Manage Profile
              <ArrowRight className="size-3.5" />
            </Button>
          </Link>
        </Card>

        <Card className="p-5 rounded-2xl border-border/80 bg-card hover:border-primary/40 transition-colors flex flex-col justify-between">
          <div className="space-y-2 mb-4">
            <div className="size-9 rounded-xl bg-destructive/10 text-destructive flex items-center justify-center">
              <Ban className="size-4" />
            </div>
            <h3 className="font-heading font-bold text-base text-foreground">
              Blocked Users
            </h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Review and unblock members you previously blocked from matching or messaging.
            </p>
          </div>
          <Link href="/dashboard/blocked">
            <Button variant="outline" size="sm" className="w-full rounded-xl gap-1.5 text-xs">
              View Blocked List
              <ArrowRight className="size-3.5" />
            </Button>
          </Link>
        </Card>
      </div>

      {/* Danger Zone: Delete Account */}
      <Card className="p-6 rounded-2xl border-destructive/30 bg-destructive/5 space-y-4">
        <div className="flex items-center gap-3">
          <div className="size-10 rounded-xl bg-destructive/15 text-destructive flex items-center justify-center">
            <ShieldAlert className="size-5" />
          </div>
          <div>
            <h2 className="font-heading font-bold text-base text-destructive">
              Danger Zone
            </h2>
            <p className="text-xs text-muted-foreground">
              Permanent and irreversible account deletion.
            </p>
          </div>
        </div>

        <p className="text-xs sm:text-sm text-foreground/80 leading-relaxed">
          Deleting your account permanently erases your study profile, peer requests, chat messages, scheduled study sessions, block records, and login credentials. This action cannot be undone.
        </p>

        <div className="pt-2">
          <Button
            variant="destructive"
            onClick={() => setDeleteModalOpen(true)}
            className="rounded-xl font-bold gap-2 text-xs sm:text-sm"
          >
            <Trash2 className="size-4" />
            Delete my account
          </Button>
        </div>
      </Card>

      {/* Delete Confirmation Modal */}
      <Dialog open={deleteModalOpen} onOpenChange={setDeleteModalOpen}>
        <DialogContent className="rounded-2xl max-w-md">
          <DialogHeader>
            <div className="size-11 rounded-xl bg-destructive/10 text-destructive flex items-center justify-center mb-2">
              <Trash2 className="size-6" />
            </div>
            <DialogTitle className="font-heading font-bold text-xl">
              Permanently delete your account?
            </DialogTitle>
            <DialogDescription className="text-sm text-muted-foreground pt-1.5 leading-relaxed">
              This action is <strong className="text-destructive">permanent and irreversible</strong>. All your profiles, study connections, message history, and authentication sessions will be immediately deleted.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter className="pt-3 gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={isDeleting}
              onClick={() => setDeleteModalOpen(false)}
              className="rounded-xl"
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={isDeleting}
              onClick={handleDeleteAccount}
              className="rounded-xl font-bold gap-1.5"
            >
              {isDeleting && <Loader2 className="size-4 animate-spin" />}
              Yes, delete my account
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  );
}
