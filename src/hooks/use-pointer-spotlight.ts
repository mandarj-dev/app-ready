"use client";

import { useCallback, type CSSProperties, type MouseEvent } from "react";

/** Track --mx/--my for a faint card spotlight (transform/opacity only). */
export function usePointerSpotlight(): {
  onMouseMove: (event: MouseEvent<HTMLElement>) => void;
  style: CSSProperties;
} {
  const onMouseMove = useCallback((event: MouseEvent<HTMLElement>) => {
    const el = event.currentTarget;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${event.clientX - rect.left}px`);
    el.style.setProperty("--my", `${event.clientY - rect.top}px`);
  }, []);

  return {
    onMouseMove,
    style: {
      ["--mx" as string]: "50%",
      ["--my" as string]: "0%",
    } as CSSProperties,
  };
}
