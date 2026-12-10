export type Model = {
  id: string;
  name: string;
  accent: string;
  created_at: string;
};

export type MetricDefinition = {
  id: string;
  model_id: string;
  key: string;
  label: string;
  unit: string;
  higher_is_better: boolean;
  sort_order: number;
};

export type Run = {
  id: string;
  model_id: string;
  version_label: string;
  notes: string;
  recorded_at: string;
};

export type RunMetric = {
  id: string;
  run_id: string;
  metric_key: string;
  value: number;
};

export type RunWithMetrics = Run & {
  metrics: Record<string, number>;
};

export type ModelCard = Model & {
  /** Latest Match % (headline for inventory). */
  latestMatchPct: number | null;
  /** Latest Within 1 day % (replaces legacy accuracy). */
  within1dPct: number | null;
  /** Match % − previous version (pts). */
  matchDelta: number | null;
  /** Chronological match % history (oldest → newest, capped). */
  matchHistory: number[];
  latestVersionLabel: string | null;
  latestRecordedAt: string | null;
  trend: "up" | "down" | "flat" | "none";
  runCount: number;
};

export const ACCENTS = [
  { key: "teal", label: "Teal", swatch: "#2dd4bf" },
  { key: "amber", label: "Amber", swatch: "#fbbf24" },
  { key: "rose", label: "Rose", swatch: "#fb7185" },
  { key: "sky", label: "Sky", swatch: "#60a5fa" },
  { key: "lime", label: "Lime", swatch: "#34d399" },
] as const;

/** Headline metric for cards / trends */
export const HEADLINE_METRIC_KEY = "match_pct";

export const DEFAULT_METRICS: Omit<MetricDefinition, "id" | "model_id">[] = [
  { key: "shipment_volume", label: "Shipment volume", unit: "", higher_is_better: true, sort_order: 0 },
  { key: "early_pct", label: "Early", unit: "%", higher_is_better: false, sort_order: 1 },
  { key: "early_count", label: "Early count", unit: "", higher_is_better: false, sort_order: 2 },
  { key: "late_pct", label: "Late", unit: "%", higher_is_better: false, sort_order: 3 },
  { key: "late_count", label: "Late count", unit: "", higher_is_better: false, sort_order: 4 },
  { key: "match_pct", label: "Match", unit: "%", higher_is_better: true, sort_order: 5 },
  { key: "match_count", label: "Match count", unit: "", higher_is_better: true, sort_order: 6 },
  { key: "early_1d_pct", label: "Early by 1 day", unit: "%", higher_is_better: false, sort_order: 7 },
  { key: "early_1d_count", label: "Early by 1 day count", unit: "", higher_is_better: false, sort_order: 8 },
  { key: "late_1d_pct", label: "Late by 1 day", unit: "%", higher_is_better: false, sort_order: 9 },
  { key: "late_1d_count", label: "Late by 1 day count", unit: "", higher_is_better: false, sort_order: 10 },
  { key: "within_1d_pct", label: "Within 1 day", unit: "%", higher_is_better: true, sort_order: 11 },
  { key: "within_1d_count", label: "Within 1 day count", unit: "", higher_is_better: true, sort_order: 12 },
];

export const ENCOURAGEMENTS = [
  "Match rate climbed",
  "Fewer late shipments",
  "Within-1-day improved",
  "Early misses down",
  "Volume logged — nice",
  "Ops desk: personal best",
  "Shipment timing looking sharper",
];
