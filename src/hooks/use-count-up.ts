"use client";

import { useEffect, useState } from "react";

function easeOutCubic(t: number): number {
  return 1 - (1 - t) ** 3;
}

/** Animate a number from 0 → value over `durationMs` (skipped when reduced motion). */
export function useCountUp(
  value: number | null | undefined,
  durationMs = 800,
  restartKey = 0,
): number | null {
  const [display, setDisplay] = useState<number | null>(
    value == null || Number.isNaN(value) ? null : 0,
  );

  useEffect(() => {
    if (value == null || Number.isNaN(value)) {
      setDisplay(null);
      return;
    }

    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduced) {
      setDisplay(value);
      return;
    }

    let frame = 0;
    const start = performance.now();
    setDisplay(0);

    const tick = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - start) / durationMs));
      setDisplay(value * easeOutCubic(t));
      if (t < 1) {
        frame = requestAnimationFrame(tick);
      } else {
        setDisplay(value);
      }
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, durationMs, restartKey]);

  return display;
}
