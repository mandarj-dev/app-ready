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
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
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
            className="lab-panel px-5 py-5"
          >
            <p className="text-[11px] font-bold uppercase tracking-[0.06em] text-[var(--lab-muted)]">
              {metric.label}
              {metric.unit ? ` · ${metric.unit}` : ""}
            </p>
            <p className="font-display mt-3 text-[28px] font-bold tracking-tight tabular-nums">
              {latestValue == null ? "—" : latestValue}
            </p>
            <p className="mt-2 text-sm font-semibold text-[var(--lab-lime)]">
              Best: {best == null ? "—" : best}
            </p>
          </motion.div>
        );
      })}
    </div>
  );
}
