"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { resolveTheme, themes } from "@/lib/themes";

/**
 * One shared FX layer driven by the theme registry.
 * All seasonal weather is CSS atmosphere (haze / mist / frost) — no icon sprites.
 */
export function SeasonalFx() {
  const { theme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  // Start true so SSR/hydration never mounts motion before we know preference.
  const [reduceMotion, setReduceMotion] = useState(true);

  useEffect(() => {
    setMounted(true);
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduceMotion(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  if (!mounted) return null;

  const themeId = resolveTheme(theme ?? resolvedTheme);
  const effect = themes[themeId].effects;

  if (reduceMotion || !effect.enabled || effect.type === "none") {
    return null;
  }

  return (
    <div
      className="theme-effects-layer"
      data-effect={effect.type}
      data-intensity={effect.intensity}
      aria-hidden="true"
    />
  );
}
