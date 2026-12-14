"use client";

import { useEffect, useState } from "react";

export type SharingState = "off" | "sharing" | "denied" | "unavailable";

/**
 * Shares the driver's position with dispatch about once a minute, only while
 * the driver app is open and visible. Only the latest position is stored.
 */
export function useLocationSharing(enabled: boolean, everyMs = 60_000): SharingState {
  const [state, setState] = useState<SharingState>("off");

  useEffect(() => {
    if (!enabled) return;
    if (!("geolocation" in navigator)) {
      const t = window.setTimeout(() => setState("unavailable"), 0);
      return () => window.clearTimeout(t);
    }
    let stopped = false;

    function report() {
      if (stopped || document.visibilityState !== "visible" || !navigator.onLine) return;
      navigator.geolocation.getCurrentPosition(
        (p) => {
          setState("sharing");
          void fetch("/api/driver/location", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              lat: p.coords.latitude,
              lng: p.coords.longitude,
              accuracy_m: Math.round(p.coords.accuracy),
              heading: p.coords.heading != null && !Number.isNaN(p.coords.heading) ? p.coords.heading : null,
            }),
          }).catch(() => {});
        },
        (err) => setState(err.code === err.PERMISSION_DENIED ? "denied" : "unavailable"),
        { enableHighAccuracy: true, timeout: 20_000, maximumAge: 30_000 },
      );
    }

    const first = window.setTimeout(report, 1500);
    const timer = window.setInterval(report, everyMs);
    const onVisible = () => {
      if (document.visibilityState === "visible") report();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      stopped = true;
      window.clearTimeout(first);
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [enabled, everyMs]);

  return state;
}
