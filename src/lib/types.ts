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
  latestAccuracy: number | null;
  trend: "up" | "down" | "flat" | "none";
  runCount: number;
};

export const ACCENTS = [
  { key: "teal", label: "Teal", swatch: "#0d9488" },
  { key: "amber", label: "Amber", swatch: "#d97706" },
  { key: "rose", label: "Rose", swatch: "#e11d48" },
  { key: "sky", label: "Sky", swatch: "#0284c7" },
  { key: "lime", label: "Lime", swatch: "#65a30d" },
] as const;

export const DEFAULT_METRICS: Omit<
  MetricDefinition,
  "id" | "model_id"
>[] = [
  {
    key: "accuracy",
    label: "Accuracy",
    unit: "%",
    higher_is_better: true,
    sort_order: 0,
  },
  {
    key: "loss",
    label: "Loss",
    unit: "",
    higher_is_better: false,
    sort_order: 1,
  },
  {
    key: "latency",
    label: "Latency",
    unit: "ms",
    higher_is_better: false,
    sort_order: 2,
  },
];

export const ENCOURAGEMENTS = [
  "New high score",
  "Model leveled up",
  "Cleaner loss — nice",
  "Latency drop unlocked",
  "Lab notes: progress confirmed",
  "Arcade mode: personal best!",
  "The lab is buzzing — keep going",
];
