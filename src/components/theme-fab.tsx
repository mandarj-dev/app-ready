"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Palette, X } from "lucide-react";
import { useTheme } from "next-themes";
import {
  COLOR_THEMES,
  THEME_SEASONAL_LINK,
  type ColorThemeId,
} from "@/lib/themes";
import { setSeasonalEffect } from "@/components/seasonal-fx";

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
  const activeSwatch =
    COLOR_THEMES.find((item) => item.id === active)?.swatch ?? "#2dd4bf";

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
            className="pointer-events-auto w-[min(18.5rem,calc(100vw-2.5rem))] origin-bottom-right rounded-2xl border border-[var(--lab-line)] bg-[var(--lab-panel)]/95 p-3 shadow-[0_24px_60px_-28px_rgba(0,0,0,0.75)] backdrop-blur-md"
            role="dialog"
            aria-label="Theme and seasonal effects"
          >
            <div className="mb-2.5 flex items-center justify-between gap-2 px-0.5">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--lab-muted)]">
                  Look &amp; weather
                </p>
                <p className="mt-0.5 text-[11px] leading-snug text-[var(--lab-muted)]">
                  Season themes bring petals, sun, leaves, or snow.
                </p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {COLOR_THEMES.map((item) => {
                const on = active === item.id;
                const linked = THEME_SEASONAL_LINK[item.id];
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
                        ? "flex items-center gap-2 rounded-xl border border-[rgba(45,212,191,0.45)] bg-[rgba(45,212,191,0.12)] px-2.5 py-2.5 text-left text-xs font-semibold text-[var(--lab-teal)]"
                        : "flex items-center gap-2 rounded-xl border border-[var(--lab-line)] bg-[var(--lab-panel-2)] px-2.5 py-2.5 text-left text-xs font-medium text-[var(--lab-muted)] transition hover:border-[rgba(45,212,191,0.35)] hover:text-[var(--lab-ink)]"
                    }
                  >
                    <span
                      className="size-2.5 shrink-0 rounded-full ring-1 ring-black/25"
                      style={{ backgroundColor: item.swatch }}
                    />
                    <span className="min-w-0 flex-1 truncate">{item.label}</span>
                    {linked !== "off" ? (
                      <span className="shrink-0 text-[9px] font-bold uppercase tracking-wide text-[var(--lab-muted)] opacity-80">
                        FX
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
        className="pointer-events-auto relative flex size-12 items-center justify-center rounded-full border border-[rgba(45,212,191,0.4)] bg-[var(--lab-teal)] text-[var(--primary-foreground)] shadow-[0_12px_32px_-12px_rgba(45,212,191,0.9)] outline-none transition hover:brightness-110 focus-visible:ring-2 focus-visible:ring-[var(--lab-teal)]/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#090b0f] active:scale-[0.96] sm:size-14"
        whileTap={{ scale: 0.94 }}
      >
        <span
          className="absolute -right-0.5 -top-0.5 size-3 rounded-full border-2 border-[var(--lab-panel)]"
          style={{ backgroundColor: activeSwatch }}
          aria-hidden
        />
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
              key="palette"
              initial={{ opacity: 0, rotate: 45 }}
              animate={{ opacity: 1, rotate: 0 }}
              exit={{ opacity: 0, rotate: -45 }}
              transition={{ duration: 0.15 }}
            >
              <Palette className="size-5" strokeWidth={2.25} />
            </motion.span>
          )}
        </AnimatePresence>
      </motion.button>
    </div>
  );
}
