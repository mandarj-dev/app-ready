"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  CloudSun,
  Flower2,
  Gauge,
  Heart,
  Leaf,
  Moon,
  Palette,
  Snowflake,
  Sun,
  X,
  type LucideIcon,
} from "lucide-react";
import { useTheme } from "next-themes";
import {
  COLOR_THEMES,
  THEME_SEASONAL_LINK,
  type ColorThemeId,
  type ThemeIconId,
} from "@/lib/themes";
import { setSeasonalEffect } from "@/components/seasonal-fx";

const THEME_ICONS: Record<ThemeIconId, LucideIcon> = {
  gauge: Gauge,
  sun: Sun,
  flower: Flower2,
  "sun-haze": CloudSun,
  leaf: Leaf,
  snowflake: Snowflake,
  moon: Moon,
  heart: Heart,
};

export function ThemeFab() {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;

    function onPointerDown(event: MouseEvent | TouchEvent) {
      const target = event.target as Node | null;
      if (rootRef.current && target && !rootRef.current.contains(target)) {
        setOpen(false);
      }
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("touchstart", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("touchstart", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const active = mounted ? theme ?? resolvedTheme ?? "ops" : "ops";
  const activeTheme = COLOR_THEMES.find((item) => item.id === active);
  const ActiveIcon = activeTheme
    ? THEME_ICONS[activeTheme.icon]
    : Palette;

  function pickTheme(id: ColorThemeId) {
    setTheme(id);
    setSeasonalEffect(THEME_SEASONAL_LINK[id]);
    setOpen(false);
  }

  return (
    <div
      ref={rootRef}
      className="pointer-events-none fixed bottom-5 right-5 z-[60] flex flex-col items-end gap-3 sm:bottom-7 sm:right-7"
    >
      <AnimatePresence>
        {open ? (
          <motion.div
            key="theme-panel"
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-auto w-[min(18.5rem,calc(100vw-2.5rem))] origin-bottom-right rounded-[13px] border border-[var(--lab-line)] bg-[var(--lab-panel)] p-3"
            role="dialog"
            aria-label="Theme and seasonal effects"
          >
            <div className="mb-2.5 px-0.5">
              <p className="text-sm font-medium text-[var(--lab-ink)]">
                Look &amp; weather
              </p>
              <p className="mt-0.5 text-xs leading-snug text-[var(--lab-muted)]">
                Soft atmospheres — season picks add gentle petals, haze, leaves,
                or snow.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {COLOR_THEMES.map((item) => {
                const on = active === item.id;
                const linked = THEME_SEASONAL_LINK[item.id];
                const Icon = THEME_ICONS[item.icon];
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => pickTheme(item.id)}
                    title={
                      linked === "off"
                        ? item.blurb
                        : `${item.blurb} · ${linked} FX`
                    }
                    className={
                      on
                        ? "flex items-center gap-2.5 rounded-[9px] border border-[var(--lab-teal)] bg-[color-mix(in_srgb,var(--lab-teal)_14%,transparent)] px-2.5 py-2.5 text-left text-xs font-medium text-[var(--lab-teal)]"
                        : "flex items-center gap-2.5 rounded-[9px] border border-[var(--lab-line)] bg-[color-mix(in_srgb,var(--lab-panel-2)_55%,transparent)] px-2.5 py-2.5 text-left text-xs font-medium text-[var(--lab-muted)] transition hover:border-[color-mix(in_srgb,var(--lab-ink)_25%,transparent)] hover:text-[var(--lab-ink)]"
                    }
                  >
                    <Icon
                      className="size-4 shrink-0"
                      style={{ color: on ? undefined : item.swatch }}
                      aria-hidden
                    />
                    <span className="min-w-0 flex-1 truncate">{item.label}</span>
                    {linked !== "off" ? (
                      <span className="shrink-0 text-[10px] text-[var(--lab-muted)] opacity-70">
                        fx
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <motion.button
        type="button"
        aria-label={open ? "Close theme picker" : "Open theme picker"}
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="pointer-events-auto relative flex size-11 items-center justify-center rounded-lg border border-[color-mix(in_srgb,var(--lab-teal)_40%,transparent)] bg-[var(--lab-teal)] text-[var(--primary-foreground)] outline-none transition hover:-translate-y-px hover:brightness-110 focus-visible:ring-2 focus-visible:ring-[var(--lab-teal)]/40 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--background)] sm:size-12"
        whileTap={{ scale: 0.94 }}
      >
        <AnimatePresence mode="wait" initial={false}>
          {open ? (
            <motion.span
              key="close"
              initial={{ opacity: 0, rotate: -45 }}
              animate={{ opacity: 1, rotate: 0 }}
              exit={{ opacity: 0, rotate: 45 }}
              transition={{ duration: 0.15 }}
            >
              <X className="size-5" strokeWidth={2.25} />
            </motion.span>
          ) : (
            <motion.span
              key="active-theme"
              initial={{ opacity: 0, rotate: 45 }}
              animate={{ opacity: 1, rotate: 0 }}
              exit={{ opacity: 0, rotate: -45 }}
              transition={{ duration: 0.15 }}
            >
              <ActiveIcon className="size-5" strokeWidth={2.25} />
            </motion.span>
          )}
        </AnimatePresence>
      </motion.button>
    </div>
  );
}
