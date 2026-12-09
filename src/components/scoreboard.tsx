"use client";

import { motion } from "framer-motion";
import {
  formatMetricValue,
  metricHasData,
  populatedMetrics,
} from "@/lib/metric-display";
import type { MetricDefinition, RunWithMetrics } from "@/lib/types";

const FEATURED_KEYS = [
  "match_pct",
  "within_1d_pct",
  "early_pct",
  "late_pct",
  "shipment_volume",
  "accuracy",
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
  selectedKeys,
}: {
  metrics: MetricDefinition[];
  runs: RunWithMetrics[];
  bumpKey: number;
  selectedKeys?: string[];
}) {
  const latest = runs[runs.length - 1];

  const featured = FEATURED_KEYS.map((key) =>
    metrics.find((m) => m.key === key),
  ).filter(
    (m): m is MetricDefinition =>
      Boolean(m) && metricHasData(runs, m!.key),
  );

  const fromSelection = (selectedKeys ?? [])
    .map((key) => metrics.find((m) => m.key === key))
    .filter(
      (m): m is MetricDefinition =>
        Boolean(m) && metricHasData(runs, m!.key),
    )
    .slice(0, 5);

  const populated = populatedMetrics(metrics, runs).slice(0, 5);

  const display =
    featured.length > 0
      ? featured.slice(0, 5)
      : fromSelection.length > 0
        ? fromSelection
        : populated.length > 0
          ? populated
          : metrics.slice(0, 5);

  if (display.length === 0) {
    return (
      <div className="lab-panel px-5 py-8 text-center text-sm text-[var(--lab-muted)]">
        No scored metrics yet — log a version to populate the board.
      </div>
    );
  }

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
              {formatMetricValue(latestValue, metric.unit)}
            </p>
            <p className="mt-2 text-sm font-semibold text-[var(--lab-lime)]">
              Best: {formatMetricValue(best, metric.unit)}
            </p>
          </motion.div>
        );
      })}
    </div>
  );
}
