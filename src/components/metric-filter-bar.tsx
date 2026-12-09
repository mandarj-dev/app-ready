"use client";

import type { MetricDefinition, RunWithMetrics } from "@/lib/types";
import {
  countMetrics,
  metricHasData,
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
}: {
  metrics: MetricDefinition[];
  runs: RunWithMetrics[];
  selectedKeys: string[];
  onChange: (keys: string[]) => void;
  label?: string;
}) {
  const ordered = sortMetricsForFilters(metrics, runs);
  const allKeys = metrics.map((m) => m.key);
  const withDataKeys = populatedMetrics(metrics, runs).map((m) => m.key);
  const rateKeys = rateMetrics(metrics).map((m) => m.key);
  const countKeys = countMetrics(metrics).map((m) => m.key);
  const selected = new Set(selectedKeys);
  const allSelected =
    allKeys.length > 0 && allKeys.every((k) => selected.has(k));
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
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--lab-muted)]">
          {label}
          <span className="ml-2 font-medium normal-case tracking-normal text-[var(--lab-ink)]/70">
            {selectedKeys.length}/{metrics.length} shown
            {withDataKeys.length < metrics.length
              ? ` · ${withDataKeys.length} with data`
              : ""}
          </span>
        </p>
        <div className="flex flex-wrap gap-2">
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
            variant={ratesSelected ? "default" : "outline"}
            disabled={rateKeys.length === 0 || ratesSelected}
            onClick={() => onChange(rateKeys)}
          >
            Rates %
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
            variant="outline"
            disabled={allSelected || metrics.length === 0}
            onClick={() => onChange(allKeys)}
          >
            Select all
          </Button>
          <Button
            type="button"
            size="xs"
            variant="ghost"
            disabled={noneSelected}
            onClick={() => onChange([])}
          >
            Clear all
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {ordered.map((metric) => {
          const on = selected.has(metric.key);
          const hasData = metricHasData(runs, metric.key);
          const swatch = colorForMetric(metrics, metric.key);
          return (
            <button
              key={metric.key}
              type="button"
              onClick={() => toggleKey(metric.key)}
              aria-pressed={on}
              title={hasData ? metric.label : `${metric.label} — no values yet`}
              className={
                on
                  ? "inline-flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-semibold transition"
                  : "inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[var(--lab-line)] bg-[var(--lab-panel-2)] px-3 py-1.5 text-xs font-semibold text-[var(--lab-muted)] transition hover:text-[var(--lab-ink)]"
              }
              style={
                on
                  ? {
                      borderColor: `${swatch}73`,
                      backgroundColor: `${swatch}1f`,
                      color: swatch,
                      opacity: hasData ? 1 : 0.55,
                    }
                  : { opacity: hasData ? 1 : 0.45 }
              }
            >
              <span
                className="size-2 rounded-full"
                style={{ backgroundColor: on ? swatch : "#4b5568" }}
              />
              {metric.label}
              {!hasData ? (
                <span className="text-[10px] font-medium opacity-70">empty</span>
              ) : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export const FILTER_COLORS = [
  "#2dd4bf",
  "#fbbf24",
  "#fb7185",
  "#60a5fa",
  "#34d399",
  "#a78bfa",
  "#f472b6",
  "#38bdf8",
  "#f59e0b",
  "#4ade80",
  "#c084fc",
  "#f43f5e",
  "#22d3ee",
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
