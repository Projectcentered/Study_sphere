import * as React from "react";
import { Metadata } from "next";
import { requireUser } from "@/lib/session";
import { ChatList } from "@/components/chat/chat-list";

export const metadata: Metadata = {
  title: "Study Chats | StudySphere",
  description: "Connect and coordinate with your accepted study partners.",
};

async function ChatPageContent() {
  await requireUser();

  return (
    <main className="min-h-[calc(100vh-4rem)] bg-background">
      <ChatList />
    </main>
  );
}

export default function ChatPage() {
  return (
    <React.Suspense
      fallback={
        <div className="max-w-3xl mx-auto py-8 px-4 space-y-4">
          <div className="h-8 w-48 bg-muted/50 rounded-lg animate-pulse" />
          <div className="h-4 w-72 bg-muted/40 rounded-md animate-pulse" />
          <div className="space-y-3 pt-4">
            <div className="h-20 bg-muted/30 rounded-2xl animate-pulse" />
            <div className="h-20 bg-muted/30 rounded-2xl animate-pulse" />
          </div>
        </div>
      }
    >
      <ChatPageContent />
    </React.Suspense>
  );
}
