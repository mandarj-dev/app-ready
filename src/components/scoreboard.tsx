"use client";

import { motion } from "framer-motion";
import type { MetricDefinition, RunWithMetrics } from "@/lib/types";

const FEATURED_KEYS = [
  "match_pct",
  "within_1d_pct",
  "early_pct",
  "late_pct",
  "shipment_volume",
];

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
  const featured = FEATURED_KEYS.map((key) =>
    metrics.find((m) => m.key === key),
  ).filter((m): m is MetricDefinition => Boolean(m));
  const display = featured.length > 0 ? featured : metrics.slice(0, 5);

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
      {display.map((metric, index) => {
        const latestValue = latest?.metrics[metric.key];
        const best = bestFor(runs, metric);
        return (
          <motion.div
            key={`${metric.id}-${bumpKey}`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              type: "spring",
              stiffness: 360,
              damping: 24,
              delay: index * 0.05,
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
