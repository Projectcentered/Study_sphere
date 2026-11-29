import * as React from "react";
import Link from "next/link";
import { Users, ArrowRight, Sparkles } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PeerCard, type PeerItemData } from "@/components/peers/peer-card";
import { EmptyState } from "@/components/shared/empty-state";

interface RecommendedPeersProps {
  peers: PeerItemData[];
  isProfileComplete: boolean;
}

export function RecommendedPeers({ peers, isProfileComplete }: RecommendedPeersProps) {
  if (!isProfileComplete) {
    return (
      <Card className="p-6 rounded-2xl border-border/80 bg-card shadow-xs">
        <EmptyState
          icon={Users}
          title="Complete your profile to unlock recommendations"
          description="We use your study topics, skill levels, and free slots to calculate match scores and recommend partners."
          action={
            <Link href="/onboarding">
              <Button size="sm" className="rounded-xl font-bold bg-primary hover:bg-primary-hover text-primary-foreground gap-1.5">
                Setup Study Profile
                <ArrowRight className="size-4" />
              </Button>
            </Link>
          }
          className="my-0 py-6 border-0 bg-transparent"
        />
      </Card>
    );
  }

  if (peers.length === 0) {
    return (
      <Card className="p-6 rounded-2xl border-border/80 bg-card shadow-xs">
        <EmptyState
          icon={Users}
          title="No recommendations found right now"
          description="Browse all peers or update your topics and availability to match with more learners."
          action={
            <Link href="/peers">
              <Button size="sm" className="rounded-xl font-bold bg-primary hover:bg-primary-hover text-primary-foreground gap-1.5">
                Browse All Peers
                <ArrowRight className="size-4" />
              </Button>
            </Link>
          }
          className="my-0 py-6 border-0 bg-transparent"
        />
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-heading font-bold text-lg text-foreground flex items-center gap-2">
            Recommended Study Peers
            <Sparkles className="size-4 text-primary" />
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Top matches sharing your topics and overlapping availability.
          </p>
        </div>
        <Link href="/peers">
          <Button variant="ghost" size="sm" className="text-xs text-primary hover:text-primary-hover gap-1 h-8">
            View All Peers
            <ArrowRight className="size-3" />
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {peers.map((peer, idx) => (
          <PeerCard key={peer.user.id} peer={peer} index={idx} />
        ))}
      </div>
    </div>
  );
}
