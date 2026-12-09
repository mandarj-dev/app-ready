"use client";

import { motion } from "framer-motion";
import {
  ACCURACY_ALIAS_KEY,
  bestForMetric,
  formatMetricValue,
  gradeLabel,
  gradeMetricValue,
  gradeSurfaceClass,
  gradeTextClass,
  metricHasData,
  populatedMetrics,
  selectBestVersion,
} from "@/lib/metric-display";
import type { MetricDefinition, RunWithMetrics } from "@/lib/types";

const FEATURED_KEYS = [
  "match_pct",
  "within_1d_pct",
  "early_pct",
  "late_pct",
  "shipment_volume",
];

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
  const bestVersion = selectBestVersion(runs);
  const usableMetrics = metrics.filter((m) => m.key !== ACCURACY_ALIAS_KEY);

  const featured = FEATURED_KEYS.map((key) =>
    usableMetrics.find((m) => m.key === key),
  ).filter(
    (m): m is MetricDefinition =>
      Boolean(m) && metricHasData(runs, m!.key),
  );

  const fromSelection = (selectedKeys ?? [])
    .map((key) => usableMetrics.find((m) => m.key === key))
    .filter(
      (m): m is MetricDefinition =>
        Boolean(m) && metricHasData(runs, m!.key),
    )
    .slice(0, 5);

  const populated = populatedMetrics(usableMetrics, runs).slice(0, 5);

  const display =
    featured.length > 0
      ? featured.slice(0, 5)
      : fromSelection.length > 0
        ? fromSelection
        : populated.length > 0
          ? populated
          : usableMetrics.slice(0, 5);

  if (display.length === 0 || !bestVersion) {
    return (
      <div className="lab-panel px-5 py-8 text-center text-sm text-[var(--lab-muted)]">
        No scored metrics yet — log a version to populate the board.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3 px-1">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--lab-muted)]">
            Top KPIs
          </p>
          <p className="mt-1 text-sm text-[var(--lab-muted)]">
            Values from the best version — highest Match %, then lowest Late %.
            Points are color-graded vs your run range.
          </p>
        </div>
        <p className="rounded-lg border border-[rgba(45,212,191,0.35)] bg-[rgba(45,212,191,0.1)] px-3 py-1.5 text-sm font-semibold text-[var(--lab-teal)]">
          Selected: {bestVersion.version_label}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {display.map((metric, index) => {
          const selectedValue = bestVersion.metrics[metric.key];
          const best = bestForMetric(runs, metric);
          const peers = runs.map((r) => r.metrics[metric.key]);
          const grade = gradeMetricValue(selectedValue, metric, peers);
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
              className={`lab-panel px-5 py-5 ${gradeSurfaceClass(grade)}`}
            >
              <div className="flex items-start justify-between gap-2">
                <p className="text-[11px] font-bold uppercase tracking-[0.06em] text-[var(--lab-muted)]">
                  {metric.label}
                  {metric.unit ? ` · ${metric.unit}` : ""}
                </p>
                {grade !== "neutral" ? (
                  <span
                    className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${gradeTextClass(grade)}`}
                  >
                    {gradeLabel(grade)}
                  </span>
                ) : null}
              </div>
              <p
                className={`font-display mt-3 text-[28px] font-bold tracking-tight tabular-nums ${gradeTextClass(grade)}`}
              >
                {formatMetricValue(selectedValue, metric.unit)}
              </p>
              <p className="mt-2 text-sm font-semibold text-[var(--lab-muted)]">
                Best ever:{" "}
                <span className="text-[var(--lab-lime)]">
                  {formatMetricValue(best, metric.unit)}
                </span>
              </p>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
