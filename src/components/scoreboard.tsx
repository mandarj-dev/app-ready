"use client";

import { motion } from "framer-motion";
import type { MetricDefinition, RunWithMetrics } from "@/lib/types";

function bestFor(
  runs: RunWithMetrics[],
  metric: MetricDefinition,
): number | null {
  const values = runs
    .map((r) => r.metrics[metric.key])
    .filter((v): v is number => v != null);
  if (values.length === 0) return null;
  return metric.higher_is_better
    ? Math.max(...values)
    : Math.min(...values);
}

export function Scoreboard({
  metrics,
  runs,
  bumpKey,
}: {
  metrics: MetricDefinition[];
  runs: RunWithMetrics[];
  bumpKey: number;
}) {
  const latest = runs[runs.length - 1];

  return (
    <div className="grid gap-3 sm:grid-cols-3">
      {metrics.map((metric, index) => {
        const latestValue = latest?.metrics[metric.key];
        const best = bestFor(runs, metric);
        return (
          <motion.div
            key={`${metric.id}-${bumpKey}`}
            initial={{ scale: 0.94, opacity: 0.6 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{
              type: "spring",
              stiffness: 380,
              damping: 18,
              delay: index * 0.04,
            }}
            className="rounded-2xl border border-[var(--lab-ink)]/10 bg-[var(--lab-ink)] px-4 py-5 text-white shadow-[0_18px_40px_-24px_rgba(15,23,42,0.7)]"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/60">
              {metric.label}
              {metric.unit ? ` · ${metric.unit}` : ""}
            </p>
            <p className="mt-2 font-display text-4xl tabular-nums">
              {latestValue == null ? "—" : latestValue}
            </p>
            <p className="mt-2 text-sm text-[var(--lab-lime)]">
              Best: {best == null ? "—" : best}
            </p>
          </motion.div>
        );
      })}
    </div>
  );
}
