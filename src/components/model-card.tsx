"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import type { ModelCard as ModelCardType } from "@/lib/types";
import { ACCENTS } from "@/lib/types";

function accentColor(key: string) {
  return ACCENTS.find((a) => a.key === key)?.swatch ?? "#0d9488";
}

export function ModelCard({ model }: { model: ModelCardType }) {
  const color = accentColor(model.accent);
  const trendLabel =
    model.trend === "up"
      ? "↑ climbing"
      : model.trend === "down"
        ? "↓ dipping"
        : model.trend === "flat"
          ? "→ steady"
          : "new entry";

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      transition={{ type: "spring", stiffness: 320, damping: 24 }}
    >
      <Link
        href={`/models/${model.id}`}
        className="block rounded-2xl border border-[var(--lab-ink)]/10 bg-white/80 p-5 shadow-[0_18px_40px_-28px_rgba(15,23,42,0.5)] backdrop-blur transition-shadow hover:shadow-[0_24px_50px_-24px_rgba(15,23,42,0.55)]"
        style={{ boxShadow: `inset 4px 0 0 ${color}` }}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--lab-muted)]">
              Model
            </p>
            <h2 className="font-display text-2xl text-[var(--lab-ink)]">
              {model.name}
            </h2>
          </div>
          <span
            className="rounded-md px-2 py-1 text-xs font-semibold text-white"
            style={{ backgroundColor: color }}
          >
            {trendLabel}
          </span>
        </div>
        <div className="mt-6 flex items-end justify-between">
          <div>
            <p className="text-xs uppercase tracking-wide text-[var(--lab-muted)]">
              Within 1 day %
            </p>
            <p
              className={`font-display text-4xl tabular-nums ${
                model.within1dPct == null
                  ? "text-[var(--lab-ink)]"
                  : model.within1dPct >= 80
                    ? "text-[var(--lab-lime)]"
                    : model.within1dPct >= 55
                      ? "text-[var(--lab-teal)]"
                      : model.within1dPct >= 30
                        ? "text-amber-300"
                        : "text-rose-300"
              }`}
            >
              {model.within1dPct == null
                ? "—"
                : `${model.within1dPct.toFixed(1)}%`}
            </p>
          </div>
          <p className="text-sm text-[var(--lab-muted)]">
            {model.runCount} run{model.runCount === 1 ? "" : "s"}
          </p>
        </div>
      </Link>
    </motion.div>
  );
}
