import type { MetricDefinition, RunWithMetrics } from "@/lib/types";

export function metricHasData(
  runs: RunWithMetrics[],
  key: string,
): boolean {
  return runs.some((run) => {
    const value = run.metrics[key];
    return value != null && !Number.isNaN(value);
  });
}

export function populatedMetrics(
  metrics: MetricDefinition[],
  runs: RunWithMetrics[],
): MetricDefinition[] {
  return metrics.filter((metric) => metricHasData(runs, metric.key));
}

export function rateMetrics(metrics: MetricDefinition[]): MetricDefinition[] {
  return metrics.filter((metric) => metric.unit === "%");
}

export function countMetrics(metrics: MetricDefinition[]): MetricDefinition[] {
  return metrics.filter(
    (metric) =>
      metric.unit !== "%" &&
      (metric.key.includes("count") ||
        metric.key.includes("volume") ||
        metric.unit === "" ||
        metric.unit.toLowerCase() === "count"),
  );
}

/** Sort: populated first, then rates, then original order. */
export function sortMetricsForFilters(
  metrics: MetricDefinition[],
  runs: RunWithMetrics[],
): MetricDefinition[] {
  return [...metrics].sort((a, b) => {
    const aData = metricHasData(runs, a.key) ? 0 : 1;
    const bData = metricHasData(runs, b.key) ? 0 : 1;
    if (aData !== bData) return aData - bData;
    const aRate = a.unit === "%" ? 0 : 1;
    const bRate = b.unit === "%" ? 0 : 1;
    if (aRate !== bRate) return aRate - bRate;
    return a.sort_order - b.sort_order;
  });
}

/**
 * Defaults from actual run data:
 * 1) populated rate (%) metrics
 * 2) else all populated metrics (cap 6 for readable multi-line)
 * 3) else first 4 definitions
 */
export function defaultMetricKeys(
  metrics: MetricDefinition[],
  runs: RunWithMetrics[],
): string[] {
  const populated = populatedMetrics(metrics, runs);
  const populatedRates = rateMetrics(populated);
  if (populatedRates.length > 0) {
    return populatedRates.map((m) => m.key);
  }
  if (populated.length > 0) {
    return populated.slice(0, 6).map((m) => m.key);
  }
  const rates = rateMetrics(metrics);
  if (rates.length > 0) return rates.slice(0, 6).map((m) => m.key);
  return metrics.slice(0, 4).map((m) => m.key);
}

export function formatMetricValue(
  value: number | null | undefined,
  unit = "",
): string {
  if (value == null || Number.isNaN(value)) return "—";
  const rounded =
    Math.abs(value) >= 100
      ? Math.round(value)
      : Number.isInteger(value)
        ? value
        : Math.round(value * 10) / 10;
  if (unit === "%") return `${rounded}%`;
  return rounded.toLocaleString();
}
