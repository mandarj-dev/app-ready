"use client";

import { useState, type CSSProperties } from "react";
import type { MetricDefinition, RunWithMetrics } from "@/lib/types";
import {
  countMetrics,
  metricHasData,
  metricHeading,
  populatedMetrics,
  rateMetrics,
  sortMetricsForFilters,
} from "@/lib/metric-display";
import { Button } from "@/components/ui/button";

export function MetricFilterBar({
  metrics,
  runs,
  selectedKeys,
  onChange,
  label = "Metrics",
  compact = false,
  onHoverKeyChange,
}: {
  metrics: MetricDefinition[];
  runs: RunWithMetrics[];
  selectedKeys: string[];
  onChange: (keys: string[]) => void;
  label?: string;
  compact?: boolean;
  onHoverKeyChange?: (key: string | null) => void;
}) {
  const [showEmpty, setShowEmpty] = useState(false);
  const ordered = sortMetricsForFilters(metrics, runs);
  const withDataKeys = populatedMetrics(metrics, runs).map((m) => m.key);
  const rateKeys = rateMetrics(metrics).map((m) => m.key);
  const countKeys = countMetrics(metrics).map((m) => m.key);
  const emptyCount = ordered.filter(
    (metric) => !metricHasData(runs, metric.key),
  ).length;
  const visible = ordered.filter(
    (metric) => showEmpty || metricHasData(runs, metric.key),
  );
  const selected = new Set(selectedKeys);
  const noneSelected = selectedKeys.length === 0;
  const withDataSelected =
    withDataKeys.length > 0 &&
    withDataKeys.every((k) => selected.has(k)) &&
    selectedKeys.length === withDataKeys.length;
  const ratesSelected =
    rateKeys.length > 0 &&
    rateKeys.every((k) => selected.has(k)) &&
    selectedKeys.length === rateKeys.length;
  const countsSelected =
    countKeys.length > 0 &&
    countKeys.every((k) => selected.has(k)) &&
    selectedKeys.length === countKeys.length;

  function toggleKey(key: string) {
    if (selected.has(key)) {
      onChange(selectedKeys.filter((k) => k !== key));
      return;
    }
    onChange([...selectedKeys, key]);
  }

  return (
    <div
      className={compact ? "space-y-2.5" : "space-y-3"}
      onMouseLeave={() => onHoverKeyChange?.(null)}
    >
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <p className="text-sm text-[color-mix(in_srgb,var(--lab-ink)_72%,transparent)]">
          <span className="font-medium text-[var(--lab-ink)]">{label}</span>
          <span className="ml-2">
            {selectedKeys.length}/{metrics.length} shown
            {emptyCount > 0 ? ` · ${withDataKeys.length} with data` : ""}
          </span>
        </p>
        <div className="flex flex-wrap items-center gap-1.5">
          <Button
            type="button"
            size="xs"
            variant={ratesSelected ? "default" : "outline"}
            disabled={rateKeys.length === 0 || ratesSelected}
            onClick={() => onChange(rateKeys)}
          >
            Rates
          </Button>
          <Button
            type="button"
            size="xs"
            variant={countsSelected ? "default" : "outline"}
            disabled={countKeys.length === 0 || countsSelected}
            onClick={() => onChange(countKeys)}
          >
            Counts
          </Button>
          <Button
            type="button"
            size="xs"
            variant={withDataSelected ? "default" : "outline"}
            disabled={withDataKeys.length === 0 || withDataSelected}
            onClick={() => onChange(withDataKeys)}
          >
            With data
          </Button>
          <Button
            type="button"
            size="xs"
            variant="outline"
            disabled={noneSelected}
            onClick={() => onChange([])}
          >
            Clear
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {visible.map((metric) => {
          const on = selected.has(metric.key);
          const hasData = metricHasData(runs, metric.key);
          const swatch = colorForMetric(metrics, metric.key);
          return (
            <button
              key={metric.key}
              type="button"
              onClick={() => toggleKey(metric.key)}
              onMouseEnter={() => onHoverKeyChange?.(metric.key)}
              onFocus={() => onHoverKeyChange?.(metric.key)}
              onBlur={() => onHoverKeyChange?.(null)}
              aria-pressed={on}
              title={
                hasData
                  ? metricHeading(metric)
                  : `${metricHeading(metric)} — no values yet`
              }
              style={
                {
                  ["--chip-color" as string]: swatch,
                } as CSSProperties
              }
              className={
                on
                  ? "lab-chip inline-flex cursor-pointer items-center gap-1.5 rounded-[9px] border border-[var(--lab-teal)] bg-[color-mix(in_srgb,var(--lab-teal)_14%,transparent)] px-2.5 py-1 text-xs font-medium text-[var(--lab-teal)]"
                  : "lab-chip inline-flex cursor-pointer items-center gap-1.5 rounded-[9px] border border-[var(--lab-line)] bg-[color-mix(in_srgb,var(--lab-panel-2)_55%,transparent)] px-2.5 py-1 text-xs font-medium text-[color-mix(in_srgb,var(--lab-ink)_70%,transparent)] hover:border-[var(--chip-color)] hover:bg-white/[0.05] hover:text-[var(--lab-ink)]"
              }
            >
              <span
                className="lab-chip__dot size-2 rounded-full"
                style={{ backgroundColor: swatch }}
              />
              {metricHeading(metric)}
            </button>
          );
        })}
        {emptyCount > 0 ? (
          <button
            type="button"
            onClick={() => setShowEmpty((value) => !value)}
            className="inline-flex cursor-pointer items-center rounded-[9px] border border-dashed border-[var(--lab-line)] px-2.5 py-1 text-xs font-medium text-[color-mix(in_srgb,var(--lab-ink)_62%,transparent)] transition hover:text-[var(--lab-ink)]"
          >
            {showEmpty ? "Hide empty" : `Show empty (${emptyCount})`}
          </button>
        ) : null}
      </div>
    </div>
  );
}

export const FILTER_COLORS = [
  "#2dd4bf",
  "#c9a227",
  "#e07a8a",
  "#6b9fd4",
  "#5bbf96",
  "#9b8fd9",
  "#d48bb0",
  "#5aa8c9",
  "#c4893a",
  "#6bc48a",
  "#a88fd4",
  "#d45a72",
  "#4db8c4",
];

/** Stable color per metric key across chart lines and filter chips. */
export function colorForMetric(
  metrics: MetricDefinition[],
  key: string,
): string {
  const index = metrics.findIndex((m) => m.key === key);
  return FILTER_COLORS[(index >= 0 ? index : 0) % FILTER_COLORS.length];
}

export { defaultMetricKeys } from "@/lib/metric-display";
