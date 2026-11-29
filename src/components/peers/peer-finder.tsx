"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Filter,
  RotateCcw,
  Users,
  Search,
  AlertTriangle,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import { TOPICS, LEVELS, DAYS, SLOTS } from "@/lib/constants";
import { PeerCard, type PeerItemData } from "./peer-card";
import { EmptyState } from "@/components/shared/empty-state";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";

export function PeerFinder() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Read current filter state from URL search params
  const currentTopic = searchParams.get("topic") || "";
  const currentLevel = searchParams.get("level") || "";
  const currentMinDays = searchParams.get("minDays") || "";
  const currentDay = searchParams.get("day") || "";
  const currentSlot = searchParams.get("slot") || "";

  // Data fetching state
  const [peers, setPeers] = React.useState<PeerItemData[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [total, setTotal] = React.useState(0);

  // Update URL helper
  const updateQueryParam = React.useCallback(
    (key: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value) {
        params.set(key, value);
      } else {
        params.delete(key);
      }
      params.delete("page"); // reset to page 1 on filter change
      router.push(`/peers?${params.toString()}`);
    },
    [router, searchParams]
  );

  const clearFilters = React.useCallback(() => {
    router.push("/peers");
  }, [router]);

  const [retryTrigger, setRetryTrigger] = React.useState(0);

  React.useEffect(() => {
    let ignore = false;
    const query = searchParams.toString();

    // Trigger fetch
    fetch(`/api/peers${query ? `?${query}` : ""}`, {
      headers: { Accept: "application/json" },
    })
      .then(async (res) => {
        if (!res.ok) {
          throw new Error(`Failed to load peers: ${res.statusText}`);
        }
        return res.json();
      })
      .then((data) => {
        if (!ignore) {
          setPeers(data.peers || []);
          setTotal(data.total || 0);
          setError(null);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!ignore) {
          setError(err instanceof Error ? err.message : "Failed to load peers");
          setLoading(false);
        }
      });

    return () => {
      ignore = true;
    };
  }, [searchParams, retryTrigger]);

  const handleRetry = () => {
    setLoading(true);
    setRetryTrigger((prev) => prev + 1);
  };

  const hasActiveFilters = Boolean(
    currentTopic || currentLevel || currentMinDays || currentDay || currentSlot
  );

  return (
    <div className="space-y-8">
      {/* 1. FILTER BAR */}
      <Card className="rounded-2xl border-border/70 bg-card p-5 shadow-sm">
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-primary" />
            <h2 className="font-heading font-semibold text-sm text-foreground">
              Filter Peers
            </h2>
            {hasActiveFilters && (
              <Badge variant="secondary" className="text-[11px] font-mono">
                Filters active
              </Badge>
            )}
          </div>

          {hasActiveFilters && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={clearFilters}
              className="h-8 px-2.5 text-xs text-muted-foreground hover:text-foreground gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Clear filters
            </Button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
          {/* Topic */}
          <div className="space-y-1">
            <Label htmlFor="filter-topic" className="text-xs font-medium text-muted-foreground">
              Topic
            </Label>
            <select
              id="filter-topic"
              value={currentTopic}
              onChange={(e) => updateQueryParam("topic", e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-border bg-background text-xs font-sans focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="">All Topics</option>
              {TOPICS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          {/* Level */}
          <div className="space-y-1">
            <Label htmlFor="filter-level" className="text-xs font-medium text-muted-foreground">
              Skill Level
            </Label>
            <select
              id="filter-level"
              value={currentLevel}
              onChange={(e) => updateQueryParam("level", e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-border bg-background text-xs font-sans focus:outline-none focus:ring-2 focus:ring-primary capitalize"
            >
              <option value="">All Levels</option>
              {LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>

          {/* Min Days */}
          <div className="space-y-1">
            <Label htmlFor="filter-mindays" className="text-xs font-medium text-muted-foreground">
              Min Days Studying
            </Label>
            <Input
              id="filter-mindays"
              type="number"
              min="0"
              placeholder="e.g. 15"
              value={currentMinDays}
              onChange={(e) => updateQueryParam("minDays", e.target.value)}
              className="h-10 text-xs bg-background rounded-xl font-mono"
            />
          </div>

          {/* Day */}
          <div className="space-y-1">
            <Label htmlFor="filter-day" className="text-xs font-medium text-muted-foreground">
              Available Day
            </Label>
            <select
              id="filter-day"
              value={currentDay}
              onChange={(e) => updateQueryParam("day", e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-border bg-background text-xs font-sans focus:outline-none focus:ring-2 focus:ring-primary uppercase font-mono"
            >
              <option value="">Any Day</option>
              {DAYS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          {/* Slot */}
          <div className="space-y-1">
            <Label htmlFor="filter-slot" className="text-xs font-medium text-muted-foreground">
              Time Slot
            </Label>
            <select
              id="filter-slot"
              value={currentSlot}
              onChange={(e) => updateQueryParam("slot", e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-border bg-background text-xs font-sans focus:outline-none focus:ring-2 focus:ring-primary capitalize"
            >
              <option value="">Any Slot</option>
              {SLOTS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </div>
      </Card>

      {/* 2. RESULTS HEADER & COUNT */}
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <p className="text-sm font-medium text-foreground">
            {loading ? (
              "Finding matching peers..."
            ) : (
              <>
                Showing <span className="text-primary font-bold">{peers.length}</span>{" "}
                {peers.length === 1 ? "match" : "matches"}
                {total > peers.length && ` (of ${total})`}
              </>
            )}
          </p>
          <span className="text-xs text-muted-foreground hidden sm:inline">• Ranked by Study Match score</span>
        </div>

        {!loading && peers.length > 0 && (
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-mono">
            <Sparkles className="w-3.5 h-3.5 text-primary" />
            Highest compatibility first
          </div>
        )}
      </div>

      {/* 3. STATES: LOADING, ERROR, EMPTY, RESULTS */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i} className="rounded-2xl border-border/60 bg-card p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Skeleton className="h-12 w-12 rounded-full" />
                  <div className="space-y-1.5">
                    <Skeleton className="h-4 w-28 rounded" />
                    <Skeleton className="h-3 w-20 rounded" />
                  </div>
                </div>
                <Skeleton className="h-6 w-20 rounded-full" />
              </div>
              <Skeleton className="h-4 w-full rounded" />
              <Skeleton className="h-4 w-3/4 rounded" />
              <Skeleton className="h-10 w-full rounded-xl mt-4" />
            </Card>
          ))}
        </div>
      ) : error ? (
        <Card className="rounded-2xl border-destructive/40 bg-card p-8 text-center space-y-4 max-w-lg mx-auto">
          <div className="w-12 h-12 rounded-2xl bg-destructive/10 text-destructive flex items-center justify-center mx-auto">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-heading font-bold text-lg text-foreground mb-1">
              Unable to load peers
            </h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {error}
            </p>
          </div>
          <Button
            type="button"
            onClick={handleRetry}
            className="h-10 px-5 rounded-xl bg-primary hover:bg-primary-hover text-primary-foreground font-medium"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Try again
          </Button>
        </Card>
      ) : peers.length === 0 ? (
        <EmptyState
          icon={hasActiveFilters ? Search : Users}
          title={hasActiveFilters ? "No matching peers found" : "No study peers found yet"}
          description={
            hasActiveFilters
              ? "None of the active students currently match all of your selected filters. Try broadening or clearing your filters to see more peers."
              : "We couldn't find other active students sharing your topics right now. More peers will appear as students join and complete their profiles."
          }
          action={
            hasActiveFilters ? (
              <Button
                type="button"
                variant="outline"
                onClick={clearFilters}
                className="rounded-xl border-border hover:bg-muted font-medium"
              >
                <RotateCcw className="w-4 h-4 mr-2" />
                Clear all filters
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {peers.map((peer, idx) => (
            <PeerCard key={peer.user.id} peer={peer} index={idx} />
          ))}
        </div>
      )}
    </div>
  );
}
