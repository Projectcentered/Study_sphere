import * as React from "react";
import { Metadata } from "next";
import { requireUser } from "@/lib/session";
import { ChatRoom } from "@/components/chat/chat-room";

export const metadata: Metadata = {
  title: "Study Chat | StudySphere",
  description: "Coordinate with your study partner",
};

interface ChatRoomPageProps {
  params: Promise<{ requestId: string }>;
}

async function ChatRoomContent({
  params,
}: {
  params: Promise<{ requestId: string }>;
}) {
  await requireUser();
  const { requestId } = await params;

  return <ChatRoom requestId={requestId} />;
}

export default function ChatDetailPage({ params }: ChatRoomPageProps) {
  return (
    <main className="min-h-[calc(100vh-4rem)] bg-background">
      <React.Suspense
        fallback={
          <div className="max-w-4xl mx-auto h-[calc(100vh-4rem)] p-4 flex flex-col justify-between border-x border-border/60">
            <div className="h-14 bg-muted/40 rounded-xl animate-pulse" />
            <div className="space-y-3 p-4">
              <div className="h-10 w-48 bg-muted/30 rounded-xl animate-pulse" />
              <div className="h-10 w-64 bg-muted/30 rounded-xl animate-pulse ml-auto" />
            </div>
            <div className="h-14 bg-muted/40 rounded-xl animate-pulse" />
          </div>
        }
      >
        <ChatRoomContent params={params} />
      </React.Suspense>
    </main>
  );
}
