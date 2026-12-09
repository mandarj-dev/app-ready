import type { MetricDefinition, RunWithMetrics } from "@/lib/types";

/** Legacy key — treated as Within 1 day %. */
export const ACCURACY_ALIAS_KEY = "accuracy";
export const WITHIN_1D_KEY = "within_1d_pct";
export const MATCH_KEY = "match_pct";
export const LATE_KEY = "late_pct";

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
  const usable = metrics.filter((m) => m.key !== ACCURACY_ALIAS_KEY);
  const populated = populatedMetrics(usable, runs);
  const populatedRates = rateMetrics(populated);
  if (populatedRates.length > 0) {
    return populatedRates.map((m) => m.key);
  }
  if (populated.length > 0) {
    return populated.slice(0, 6).map((m) => m.key);
  }
  const rates = rateMetrics(usable);
  if (rates.length > 0) return rates.slice(0, 6).map((m) => m.key);
  return usable.slice(0, 4).map((m) => m.key);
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

/** Heading without duplicated units ("Match % · %" → "Match"). */
export function metricHeading(
  metric: Pick<MetricDefinition, "label" | "unit">,
): string {
  const unit = metric.unit.trim();
  let label = metric.label.trim();
  if (unit) {
    const unitSuffix = new RegExp(
      `\\s*[·•]?\\s*${escapeRegExp(unit)}$`,
      "i",
    );
    label = label.replace(unitSuffix, "").trim();
  }
  return label || metric.label.trim();
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export type MetricDelta = {
  delta: number;
  improved: boolean | null;
};

/** Signed change current − previous; improved respects higher_is_better. */
export function computeMetricDelta(
  current: number | null | undefined,
  previous: number | null | undefined,
  metric: Pick<MetricDefinition, "higher_is_better">,
): MetricDelta | null {
  if (
    current == null ||
    previous == null ||
    Number.isNaN(current) ||
    Number.isNaN(previous)
  ) {
    return null;
  }
  const delta = current - previous;
  if (Math.abs(delta) < 0.05) {
    return { delta: 0, improved: null };
  }
  const improved = metric.higher_is_better ? delta > 0 : delta < 0;
  return { delta, improved };
}

/** e.g. "▲ 2.1 pts vs alpha" */
export function formatMetricDelta(
  delta: MetricDelta,
  unit: string,
  previousLabel: string,
): string {
  if (delta.delta === 0) {
    return `● flat vs ${previousLabel}`;
  }
  const abs = Math.abs(delta.delta);
  const rounded =
    abs >= 100 ? Math.round(abs) : Math.round(abs * 10) / 10;
  const arrow = delta.delta > 0 ? "▲" : "▼";
  const amount =
    unit === "%"
      ? `${rounded} pts`
      : rounded.toLocaleString("en-US");
  return `${arrow} ${amount} vs ${previousLabel}`;
}

export function deltaTextClass(improved: boolean | null): string {
  if (improved === true) return "text-[var(--lab-lime)]";
  if (improved === false) return "text-rose-300";
  return "text-[var(--lab-muted)]";
}

export type MetricGrade = "excellent" | "good" | "fair" | "poor" | "neutral";

/**
 * Color-grade a metric point vs the observed range (and % absolute scale when unit is %).
 * Higher-is-better metrics: high = excellent. Lower-is-better: low = excellent.
 */
export function gradeMetricValue(
  value: number | null | undefined,
  metric: Pick<MetricDefinition, "higher_is_better" | "unit">,
  peers: Array<number | null | undefined> = [],
): MetricGrade {
  if (value == null || Number.isNaN(value)) return "neutral";

  const numericPeers = peers.filter(
    (v): v is number => v != null && !Number.isNaN(v),
  );

  let score: number;
  if (metric.unit === "%" && numericPeers.length < 2) {
    score = Math.min(1, Math.max(0, value / 100));
    if (!metric.higher_is_better) score = 1 - score;
  } else if (numericPeers.length >= 2) {
    const min = Math.min(...numericPeers);
    const max = Math.max(...numericPeers);
    if (max === min) return "good";
    const ratio = (value - min) / (max - min);
    score = metric.higher_is_better ? ratio : 1 - ratio;
  } else {
    return "neutral";
  }

  if (score >= 0.8) return "excellent";
  if (score >= 0.55) return "good";
  if (score >= 0.3) return "fair";
  return "poor";
}

export function gradeTextClass(grade: MetricGrade): string {
  switch (grade) {
    case "excellent":
      return "text-[var(--lab-lime)]";
    case "good":
      return "text-[var(--lab-teal)]";
    case "fair":
      return "text-amber-300";
    case "poor":
      return "text-rose-300";
    default:
      return "text-[var(--lab-ink)]";
  }
}

export function gradeSurfaceClass(grade: MetricGrade): string {
  switch (grade) {
    case "excellent":
      return "border-[rgba(91,191,150,0.28)]";
    case "good":
      return "border-[rgba(45,212,191,0.28)]";
    case "fair":
      return "border-[rgba(212,168,90,0.28)]";
    case "poor":
      return "border-[rgba(251,113,133,0.28)]";
    default:
      return "";
  }
}

export function gradeLabel(grade: MetricGrade): string {
  switch (grade) {
    case "excellent":
      return "Excellent";
    case "good":
      return "Good";
    case "fair":
      return "Fair";
    case "poor":
      return "Needs work";
    default:
      return "";
  }
}

/**
 * Map legacy `accuracy` onto `within_1d_pct` on a metrics bag.
 * Prefer an existing within_1d_pct value when both are present.
 */
export function syncAccuracyAlias(
  metrics: Record<string, number>,
): Record<string, number> {
  const next = { ...metrics };
  if (next[ACCURACY_ALIAS_KEY] != null) {
    if (next[WITHIN_1D_KEY] == null) {
      next[WITHIN_1D_KEY] = next[ACCURACY_ALIAS_KEY];
    }
    delete next[ACCURACY_ALIAS_KEY];
  }
  return next;
}

/**
 * Pick one version for top KPIs: highest Match %, then lowest Late %.
 */
export function selectBestVersion(
  runs: RunWithMetrics[],
): RunWithMetrics | null {
  if (runs.length === 0) return null;

  const ranked = [...runs].sort((a, b) => {
    const matchA = a.metrics[MATCH_KEY];
    const matchB = b.metrics[MATCH_KEY];
    const hasMatchA = matchA != null;
    const hasMatchB = matchB != null;
    if (hasMatchA && hasMatchB && matchA !== matchB) {
      return matchB - matchA;
    }
    if (hasMatchA !== hasMatchB) return hasMatchA ? -1 : 1;

    const lateA = a.metrics[LATE_KEY];
    const lateB = b.metrics[LATE_KEY];
    const hasLateA = lateA != null;
    const hasLateB = lateB != null;
    if (hasLateA && hasLateB && lateA !== lateB) {
      return lateA - lateB;
    }
    if (hasLateA !== hasLateB) return hasLateA ? -1 : 1;

    return 0;
  });

  return ranked[0] ?? null;
}

export function bestForMetric(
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
