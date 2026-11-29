import * as React from "react";
import { Metadata } from "next";
import { requireAdmin } from "@/lib/session";
import { AdminDashboard } from "@/components/admin/admin-dashboard";

export const metadata: Metadata = {
  title: "Admin Panel | StudySphere",
  description: "Administrative moderation and user management",
};

async function AdminContent() {
  await requireAdmin();
  return <AdminDashboard />;
}

export default function AdminPage() {
  return (
    <main className="min-h-[calc(100vh-4rem)] bg-background">
      <React.Suspense
        fallback={
          <div className="max-w-5xl mx-auto py-8 px-4 space-y-4">
            <div className="h-10 w-48 bg-muted/50 rounded-xl animate-pulse" />
            <div className="h-4 w-72 bg-muted/40 rounded-md animate-pulse" />
            <div className="space-y-3 pt-6">
              <div className="h-32 bg-muted/30 rounded-2xl animate-pulse" />
              <div className="h-32 bg-muted/30 rounded-2xl animate-pulse" />
            </div>
          </div>
        }
      >
        <AdminContent />
      </React.Suspense>
    </main>
  );
}
