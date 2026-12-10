import type { RunWithMetrics } from "@/lib/types";

export const EDD_BIN_KEYS = [
  "early_2plus",
  "early_1d",
  "match",
  "late_1d",
  "late_2plus",
] as const;

export type EddBinKey = (typeof EDD_BIN_KEYS)[number];

export const EDD_BIN_LABELS: Record<EddBinKey, string> = {
  early_2plus: "2+ days early",
  early_1d: "1 day early",
  match: "Exact match",
  late_1d: "1 day late",
  late_2plus: "2+ days late",
};

export type EddDistribution = Record<EddBinKey, number | null>;

function num(metrics: Record<string, number>, key: string): number | null {
  const value = metrics[key];
  return value != null && Number.isFinite(value) ? value : null;
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function residual(total: number | null, part: number | null): number | null {
  if (total == null) return null;
  if (part == null) return round2(Math.max(0, total));
  return round2(Math.max(0, total - part));
}

/** Map a run's timing % metrics into the five EDD error bins. */
export function eddDistributionFromRun(
  run: RunWithMetrics | null | undefined,
): EddDistribution {
  if (!run) {
    return {
      early_2plus: null,
      early_1d: null,
      match: null,
      late_1d: null,
      late_2plus: null,
    };
  }

  const early = num(run.metrics, "early_pct");
  const early1d = num(run.metrics, "early_1d_pct");
  const match = num(run.metrics, "match_pct");
  const late = num(run.metrics, "late_pct");
  const late1d = num(run.metrics, "late_1d_pct");

  return {
    early_2plus: residual(early, early1d),
    early_1d: early1d,
    match,
    late_1d: late1d,
    late_2plus: residual(late, late1d),
  };
}

export function eddSeriesValues(dist: EddDistribution): (number | null)[] {
  return EDD_BIN_KEYS.map((key) => dist[key]);
}

/** Runs newest-first → previous is the next entry after selected. */
export function previousRun(
  runsNewestFirst: RunWithMetrics[],
  selectedId: string,
): RunWithMetrics | null {
  const index = runsNewestFirst.findIndex((run) => run.id === selectedId);
  if (index < 0 || index >= runsNewestFirst.length - 1) return null;
  return runsNewestFirst[index + 1] ?? null;
}

export function formatEddPct(value: number | null | undefined): string {
  if (value == null || Number.isNaN(value)) return "—";
  const rounded = Math.round(value * 100) / 100;
  return `${rounded.toFixed(2)}%`;
}
