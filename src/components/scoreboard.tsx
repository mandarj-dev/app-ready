"use client";

import { motion, useReducedMotion } from "framer-motion";
import {
  ACCURACY_ALIAS_KEY,
  computeMetricDelta,
  deltaTextClass,
  formatMetricDelta,
  formatMetricValue,
  metricHasData,
  metricHeading,
  populatedMetrics,
} from "@/lib/metric-display";
import { previousRun } from "@/lib/edd-distribution";
import { useCountUp } from "@/hooks/use-count-up";
import { usePointerSpotlight } from "@/hooks/use-pointer-spotlight";
import type { MetricDefinition, RunWithMetrics } from "@/lib/types";

const FEATURED_KEYS = [
  "match_pct",
  "within_1d_pct",
  "early_pct",
  "late_pct",
  "shipment_volume",
];

const ENTRANCE_EASE = [0.2, 0.7, 0.2, 1] as const;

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
  const reduceMotion = useReducedMotion();
  const newestFirst = [...runs].sort(
    (a, b) =>
      new Date(b.recorded_at).getTime() - new Date(a.recorded_at).getTime(),
  );
  const latest = newestFirst[0] ?? null;
  const previous = latest ? previousRun(newestFirst, latest.id) : null;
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

  if (display.length === 0 || !latest) {
    return (
      <div className="lab-panel px-5 py-8 text-center text-sm text-[color-mix(in_srgb,var(--lab-ink)_72%,transparent)]">
        No scored metrics yet — log a version to populate the board.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <p className="max-w-xl text-sm text-[color-mix(in_srgb,var(--lab-ink)_72%,transparent)]">
          Latest version vs the one before it — deltas show whether the change
          helped for each metric.
        </p>
        <p className="text-sm text-[color-mix(in_srgb,var(--lab-ink)_72%,transparent)]">
          <span className="text-[var(--lab-ink)]">{latest.version_label}</span>
          {previous ? (
            <span className="text-[var(--lab-muted)]">
              {" "}
              vs {previous.version_label}
            </span>
          ) : null}
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {display.map((metric, index) => {
          const selectedValue = latest.metrics[metric.key];
          const previousValue = previous?.metrics[metric.key];
          const delta = computeMetricDelta(
            selectedValue,
            previousValue,
            metric,
          );
          return (
            <KpiCard
              key={`${metric.id}-${bumpKey}`}
              metric={metric}
              value={selectedValue}
              delta={delta}
              previousLabel={previous?.version_label}
              index={index}
              bumpKey={bumpKey}
              reduceMotion={Boolean(reduceMotion)}
            />
          );
        })}
      </div>
    </div>
  );
}

function KpiCard({
  metric,
  value,
  delta,
  previousLabel,
  index,
  bumpKey,
  reduceMotion,
}: {
  metric: MetricDefinition;
  value: number | null | undefined;
  delta: ReturnType<typeof computeMetricDelta>;
  previousLabel?: string;
  index: number;
  bumpKey: number;
  reduceMotion: boolean;
}) {
  const counted = useCountUp(value, 800, bumpKey);
  const spotlight = usePointerSpotlight();
  const nudge =
    delta && delta.delta !== 0
      ? delta.delta > 0
        ? "-2px"
        : "2px"
      : "0px";

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.5,
        ease: ENTRANCE_EASE,
        delay: reduceMotion ? 0 : index * 0.07,
      }}
      onMouseMove={spotlight.onMouseMove}
      style={spotlight.style}
      className="lab-panel lab-panel--interactive lab-panel--spotlight lab-kpi"
    >
      <div>
        <p className="lab-kpi__value">
          {formatMetricValue(counted, metric.unit)}
        </p>
        <p className="lab-kpi__label mt-1.5">
          {metricHeading(metric)}
          {metric.unit ? (
            <span className="text-[var(--lab-muted)]"> · {metric.unit}</span>
          ) : null}
        </p>
      </div>
      <p
        className={`lab-kpi__meta ${
          delta ? deltaTextClass(delta.improved) : ""
        }`}
      >
        {delta && previousLabel ? (
          <span
            className="lab-delta-nudge"
            style={{ ["--nudge" as string]: nudge }}
          >
            {formatMetricDelta(delta, metric.unit, previousLabel)}
          </span>
        ) : previousLabel ? (
          `No prior ${metricHeading(metric).toLowerCase()}`
        ) : (
          "First version logged"
        )}
      </p>
    </motion.div>
  );
}
