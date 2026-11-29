"use client";

import { useEffect, useRef } from "react";

export interface UsePollingOptions {
  /**
   * Base polling interval in milliseconds (default: 4000ms = 4s)
   */
  interval?: number;
  /**
   * Maximum interval after exponential backoff on errors (default: 32000ms = 32s)
   */
  maxInterval?: number;
  /**
   * Whether polling is currently enabled
   */
  enabled?: boolean;
  /**
   * Async polling function to execute
   */
  onPoll: () => Promise<void> | void;
}

export function usePolling({
  interval = 4000,
  maxInterval = 32000,
  enabled = true,
  onPoll,
}: UsePollingOptions) {
  const onPollRef = useRef(onPoll);
  useEffect(() => {
    onPollRef.current = onPoll;
  });

  const intervalRef = useRef(interval);
  useEffect(() => {
    intervalRef.current = interval;
  }, [interval]);

  useEffect(() => {
    if (!enabled) return;

    let timer: ReturnType<typeof setTimeout> | null = null;
    let currentInterval = intervalRef.current;

    const runPoll = async () => {
      if (typeof document !== "undefined" && document.visibilityState !== "visible") {
        return;
      }

      try {
        await onPollRef.current();
        currentInterval = intervalRef.current;
      } catch {
        currentInterval = Math.min(currentInterval * 2, maxInterval);
      } finally {
        if (enabled) {
          timer = setTimeout(runPoll, currentInterval);
        }
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        currentInterval = intervalRef.current;
        if (timer) clearTimeout(timer);
        runPoll();
      } else {
        if (timer) {
          clearTimeout(timer);
          timer = null;
        }
      }
    };

    if (typeof document !== "undefined") {
      document.addEventListener("visibilitychange", handleVisibilityChange);
    }

    timer = setTimeout(runPoll, currentInterval);

    return () => {
      if (typeof document !== "undefined") {
        document.removeEventListener("visibilitychange", handleVisibilityChange);
      }
      if (timer) clearTimeout(timer);
    };
  }, [enabled, maxInterval]);
}
