"use client";

import { useEffect, useRef, useState } from "react";

/** Counts up to a number when it first appears (respects reduced motion). */
export function CountUp({
  value,
  format = (n) => Math.round(n).toLocaleString("en-ZA"),
  duration = 700,
}: {
  value: number;
  format?: (n: number) => string;
  duration?: number;
}) {
  const [shown, setShown] = useState(value);
  const started = useRef(false);

  useEffect(() => {
    if (started.current) {
      const t = window.setTimeout(() => setShown(value), 0);
      return () => window.clearTimeout(t);
    }
    started.current = true;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || value === 0) return;
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setShown(value * eased);
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame((now) => {
      setShown(0);
      tick(now);
    });
    return () => cancelAnimationFrame(frame);
  }, [value, duration]);

  return <>{format(shown)}</>;
}

export function CountUpRand({ value }: { value: number }) {
  return (
    <CountUp
      value={value}
      format={(n) => `R${Math.round(n).toLocaleString("en-ZA").replace(/,/g, " ")}`}
    />
  );
}
