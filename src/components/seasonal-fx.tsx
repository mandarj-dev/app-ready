"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import {
  SEASONAL_EFFECTS,
  SEASONAL_FX_PRESET,
  SEASONAL_STORAGE_KEY,
  type SeasonalEffectId,
} from "@/lib/themes";

const SeasonalBackground = dynamic(
  () =>
    import("nextjs-seasonal-plugin").then((mod) => mod.SeasonalBackground),
  { ssr: false },
);

function readEffect(): SeasonalEffectId {
  if (typeof window === "undefined") return "off";
  const raw = window.localStorage.getItem(SEASONAL_STORAGE_KEY);
  if (SEASONAL_EFFECTS.some((e) => e.id === raw)) {
    return raw as SeasonalEffectId;
  }
  return "off";
}

export function SeasonalFx() {
  const [effect, setEffect] = useState<SeasonalEffectId>("off");
  const [ready, setReady] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    setEffect(readEffect());
    setReady(true);

    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduceMotion(media.matches);
    const onMotion = () => setReduceMotion(media.matches);
    media.addEventListener("change", onMotion);

    function onStorage(event: StorageEvent) {
      if (event.key === SEASONAL_STORAGE_KEY) {
        setEffect(readEffect());
      }
    }
    function onCustom() {
      setEffect(readEffect());
    }
    window.addEventListener("storage", onStorage);
    window.addEventListener("model-lab-seasonal", onCustom);
    return () => {
      media.removeEventListener("change", onMotion);
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("model-lab-seasonal", onCustom);
    };
  }, []);

  if (!ready || effect === "off" || reduceMotion) return null;

  const config = SEASONAL_EFFECTS.find((e) => e.id === effect);
  if (!config) return null;

  const preset = SEASONAL_FX_PRESET[effect];

  return (
    <div className="pointer-events-none fixed inset-0 z-[1] overflow-hidden">
      <SeasonalBackground
        {...(config.theme
          ? { theme: config.theme, disableAutoDetect: true }
          : { disableAutoDetect: false })}
        intensity={preset.intensity}
        particleCount={preset.particleCount}
        opacity={preset.opacity}
        zIndex={1}
        hemisphere="northern"
      />
    </div>
  );
}

export function setSeasonalEffect(id: SeasonalEffectId) {
  window.localStorage.setItem(SEASONAL_STORAGE_KEY, id);
  window.dispatchEvent(new Event("model-lab-seasonal"));
}

export function getSeasonalEffect(): SeasonalEffectId {
  return readEffect();
}
