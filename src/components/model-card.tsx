"use client";

import { motion } from "framer-motion";
import type { ModelCard as ModelCardType } from "@/lib/types";
import { ACCENTS } from "@/lib/types";
import { TransitionLink } from "@/components/transition-link";

function accentColor(key: string) {
  return ACCENTS.find((a) => a.key === key)?.swatch ?? "#0d9488";
}

export function ModelCard({ model }: { model: ModelCardType }) {
  const color = accentColor(model.accent);
  const trendLabel =
    model.trend === "up"
      ? "Climbing"
      : model.trend === "down"
        ? "Dipping"
        : model.trend === "flat"
          ? "Steady"
          : "New";

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
    >
      <TransitionLink
        href={`/models/${model.id}`}
        className="lab-panel lab-panel--interactive block p-5"
        style={{ borderLeftColor: color, borderLeftWidth: 3 }}
      >
        <div className="flex items-start justify-between gap-3">
          <h2 className="font-display text-xl font-semibold tracking-tight text-[var(--lab-ink)]">
            {model.name}
          </h2>
          <span className="shrink-0 text-sm text-[var(--lab-muted)]">
            {trendLabel}
          </span>
        </div>
        <div className="mt-5 flex items-end justify-between gap-3">
          <div>
            <p
              className={`text-[2rem] font-semibold tracking-tight tabular-nums ${
                model.within1dPct == null
                  ? "text-[var(--lab-muted)]"
                  : "text-[var(--lab-teal)]"
              }`}
            >
              {model.within1dPct == null
                ? "—"
                : `${model.within1dPct.toFixed(1)}%`}
            </p>
            <p className="mt-1 text-sm text-[var(--lab-muted)]">Within 1 day</p>
          </div>
          <p className="text-sm text-[var(--lab-muted)]">
            {model.runCount} run{model.runCount === 1 ? "" : "s"}
          </p>
        </div>
      </TransitionLink>
    </motion.div>
  );
}
