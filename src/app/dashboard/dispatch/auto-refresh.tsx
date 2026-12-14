"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/** Refreshes the dispatch data (map, statuses) every 30 seconds while the tab is visible. */
export function AutoRefresh({ everyMs = 30_000 }: { everyMs?: number }) {
  const router = useRouter();
  useEffect(() => {
    const t = window.setInterval(() => {
      if (document.visibilityState === "visible") router.refresh();
    }, everyMs);
    return () => window.clearInterval(t);
  }, [router, everyMs]);
  return null;
}
