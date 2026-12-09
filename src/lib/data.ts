import { sql } from "@/lib/db";
import {
  DEFAULT_METRICS,
  HEADLINE_METRIC_KEY,
  type MetricDefinition,
  type Model,
  type ModelCard,
  type Run,
  type RunMetric,
  type RunWithMetrics,
} from "@/lib/types";

function asIso(value: unknown): string {
  if (value instanceof Date) return value.toISOString();
  return String(value);
}

function mapModel(row: Record<string, unknown>): Model {
  return {
    id: String(row.id),
    name: String(row.name),
    accent: String(row.accent),
    created_at: asIso(row.created_at),
  };
}

function mapMetric(row: Record<string, unknown>): MetricDefinition {
  return {
    id: String(row.id),
    model_id: String(row.model_id),
    key: String(row.key),
    label: String(row.label),
    unit: String(row.unit ?? ""),
    higher_is_better: Boolean(row.higher_is_better),
    sort_order: Number(row.sort_order),
  };
}

function mapRun(row: Record<string, unknown>): Run {
  return {
    id: String(row.id),
    model_id: String(row.model_id),
    version_label: String(row.version_label),
    notes: String(row.notes ?? ""),
    recorded_at: asIso(row.recorded_at),
  };
}

export async function listModelCards(): Promise<ModelCard[]> {
  const models = (await sql("select * from models order by created_at desc")).map(
    mapModel,
  );
  const cards: ModelCard[] = [];

  for (const model of models) {
    const runs = (
      await sql(
        "select * from runs where model_id = $1 order by recorded_at desc",
        [model.id],
      )
    ).map(mapRun);

    let latestAccuracy: number | null = null;
    let trend: ModelCard["trend"] = "none";

    if (runs.length > 0) {
      const latestId = runs[0].id;
      const prevId = runs[1]?.id;
      const latestMetrics = await sql<{ metric_key: string; value: number }>(
        "select metric_key, value from run_metrics where run_id = $1",
        [latestId],
      );
      const headline =
        latestMetrics.find((m) => m.metric_key === HEADLINE_METRIC_KEY) ??
        latestMetrics.find((m) => m.metric_key === "accuracy") ??
        latestMetrics[0];
      latestAccuracy = headline ? Number(headline.value) : null;

      if (prevId && latestAccuracy != null && headline) {
        const prevMetrics = await sql<{ metric_key: string; value: number }>(
          "select metric_key, value from run_metrics where run_id = $1",
          [prevId],
        );
        const prevHead = prevMetrics.find(
          (m) => m.metric_key === headline.metric_key,
        );
        if (prevHead) {
          const prev = Number(prevHead.value);
          trend =
            latestAccuracy > prev ? "up" : latestAccuracy < prev ? "down" : "flat";
        }
      }
    }

    cards.push({
      ...model,
      latestAccuracy,
      trend,
      runCount: runs.length,
    });
  }

  return cards;
}

export async function getModel(id: string): Promise<Model | null> {
  const rows = await sql("select * from models where id = $1", [id]);
  return rows[0] ? mapModel(rows[0]) : null;
}

export async function listMetrics(modelId: string): Promise<MetricDefinition[]> {
  return (
    await sql(
      "select * from metric_definitions where model_id = $1 order by sort_order asc, label asc",
      [modelId],
    )
  ).map(mapMetric);
}

/** Ensure shipment default metrics exist on a model (idempotent). */
export async function ensureDefaultMetrics(modelId: string): Promise<MetricDefinition[]> {
  const existing = await listMetrics(modelId);
  const have = new Set(existing.map((m) => m.key));
  for (const metric of DEFAULT_METRICS) {
    if (have.has(metric.key)) continue;
    await sql(
      `insert into metric_definitions
       (id, model_id, key, label, unit, higher_is_better, sort_order)
       values ($1, $2, $3, $4, $5, $6, $7)
       on conflict (model_id, key) do nothing`,
      [
        crypto.randomUUID(),
        modelId,
        metric.key,
        metric.label,
        metric.unit,
        metric.higher_is_better,
        metric.sort_order,
      ],
    );
  }
  return listMetrics(modelId);
}

export async function listRunsWithMetrics(
  modelId: string,
): Promise<RunWithMetrics[]> {
  const runs = (
    await sql(
      "select * from runs where model_id = $1 order by recorded_at asc",
      [modelId],
    )
  ).map(mapRun);

  if (runs.length === 0) return [];

  const placeholders = runs.map((_, i) => `$${i + 1}`).join(", ");
  const metrics = await sql<{
    run_id: string;
    metric_key: string;
    value: number;
  }>(
    `select run_id, metric_key, value from run_metrics
     where run_id in (${placeholders})`,
    runs.map((r) => r.id),
  );

  const byRun = new Map<string, Record<string, number>>();
  for (const m of metrics) {
    const bucket = byRun.get(m.run_id) ?? {};
    bucket[m.metric_key] = Number(m.value);
    byRun.set(m.run_id, bucket);
  }

  return runs.map((run) => ({
    ...run,
    metrics: byRun.get(run.id) ?? {},
  }));
}

export async function createModel(name: string, accent: string): Promise<Model> {
  const id = crypto.randomUUID();
  await sql(
    "insert into models (id, name, accent) values ($1, $2, $3)",
    [id, name, accent],
  );
  for (const metric of DEFAULT_METRICS) {
    await sql(
      `insert into metric_definitions
       (id, model_id, key, label, unit, higher_is_better, sort_order)
       values ($1, $2, $3, $4, $5, $6, $7)`,
      [
        crypto.randomUUID(),
        id,
        metric.key,
        metric.label,
        metric.unit,
        metric.higher_is_better,
        metric.sort_order,
      ],
    );
  }
  const model = await getModel(id);
  if (!model) throw new Error("Failed to create model");
  return model;
}

export async function deleteModel(id: string): Promise<void> {
  await sql("delete from models where id = $1", [id]);
}

export async function addMetric(
  modelId: string,
  input: {
    key: string;
    label: string;
    unit: string;
    higher_is_better: boolean;
  },
): Promise<MetricDefinition> {
  const existing = await listMetrics(modelId);
  const sortOrder =
    existing.reduce((max, m) => Math.max(max, m.sort_order), -1) + 1;
  const id = crypto.randomUUID();
  await sql(
    `insert into metric_definitions
     (id, model_id, key, label, unit, higher_is_better, sort_order)
     values ($1, $2, $3, $4, $5, $6, $7)`,
    [
      id,
      modelId,
      input.key,
      input.label,
      input.unit,
      input.higher_is_better,
      sortOrder,
    ],
  );
  const rows = await sql("select * from metric_definitions where id = $1", [id]);
  return mapMetric(rows[0]);
}

export async function deleteMetric(id: string): Promise<void> {
  await sql("delete from metric_definitions where id = $1", [id]);
}

export type LogRunResult = {
  run: RunWithMetrics;
  improved: boolean;
  improvedKeys: string[];
};

export async function logRun(
  modelId: string,
  input: {
    version_label: string;
    notes: string;
    values: Record<string, number>;
  },
): Promise<LogRunResult> {
  const metrics = await listMetrics(modelId);
  const previous = await listRunsWithMetrics(modelId);
  const last = previous[previous.length - 1];

  const runId = crypto.randomUUID();
  await sql(
    `insert into runs (id, model_id, version_label, notes)
     values ($1, $2, $3, $4)`,
    [runId, modelId, input.version_label, input.notes],
  );

  for (const [key, value] of Object.entries(input.values)) {
    await sql(
      `insert into run_metrics (id, run_id, metric_key, value)
       values ($1, $2, $3, $4)`,
      [crypto.randomUUID(), runId, key, value],
    );
  }

  const improvedKeys: string[] = [];
  if (last) {
    for (const def of metrics) {
      const next = input.values[def.key];
      const prev = last.metrics[def.key];
      if (next == null || prev == null) continue;
      const better = def.higher_is_better ? next > prev : next < prev;
      if (better) improvedKeys.push(def.key);
    }
  } else if (Object.keys(input.values).length > 0) {
    improvedKeys.push(...Object.keys(input.values));
  }

  const runRows = await sql("select * from runs where id = $1", [runId]);
  const metricRows = await sql<RunMetric>(
    "select * from run_metrics where run_id = $1",
    [runId],
  );
  const run = mapRun(runRows[0]);
  const metricsMap: Record<string, number> = {};
  for (const row of metricRows) {
    metricsMap[row.metric_key] = Number(row.value);
  }

  return {
    run: { ...run, metrics: metricsMap },
    improved: improvedKeys.length > 0,
    improvedKeys,
  };
}

export async function updateRun(
  modelId: string,
  runId: string,
  input: {
    version_label: string;
    notes: string;
    values: Record<string, number>;
  },
): Promise<LogRunResult> {
  const metrics = await listMetrics(modelId);
  const allRuns = await listRunsWithMetrics(modelId);
  const index = allRuns.findIndex((r) => r.id === runId);
  if (index < 0) throw new Error("Run not found");
  const previous = index > 0 ? allRuns[index - 1] : undefined;

  await sql(
    `update runs set version_label = $1, notes = $2 where id = $3 and model_id = $4`,
    [input.version_label, input.notes, runId, modelId],
  );
  await sql("delete from run_metrics where run_id = $1", [runId]);
  for (const [key, value] of Object.entries(input.values)) {
    await sql(
      `insert into run_metrics (id, run_id, metric_key, value)
       values ($1, $2, $3, $4)`,
      [crypto.randomUUID(), runId, key, value],
    );
  }

  const improvedKeys: string[] = [];
  if (previous) {
    for (const def of metrics) {
      const next = input.values[def.key];
      const prev = previous.metrics[def.key];
      if (next == null || prev == null) continue;
      const better = def.higher_is_better ? next > prev : next < prev;
      if (better) improvedKeys.push(def.key);
    }
  }

  const runRows = await sql("select * from runs where id = $1", [runId]);
  const metricRows = await sql<RunMetric>(
    "select * from run_metrics where run_id = $1",
    [runId],
  );
  const run = mapRun(runRows[0]);
  const metricsMap: Record<string, number> = {};
  for (const row of metricRows) {
    metricsMap[row.metric_key] = Number(row.value);
  }

  return {
    run: { ...run, metrics: metricsMap },
    improved: improvedKeys.length > 0,
    improvedKeys,
  };
}

export async function deleteRun(runId: string): Promise<void> {
  await sql("delete from runs where id = $1", [runId]);
}

export async function ensureDemoSeed(): Promise<void> {
  const existing = await sql<{ count: string }>(
    "select count(*)::text as count from models",
  );
  if (Number(existing[0]?.count ?? 0) > 0) return;

  const vision = await createModel("Lane East Hub", "teal");
  await logRun(vision.id, {
    version_label: "v0.1",
    notes: "Baseline carrier window",
    values: {
      shipment_volume: 1200,
      early_pct: 18.2,
      early_count: 218,
      late_pct: 12.4,
      late_count: 149,
      match_pct: 69.4,
      match_count: 833,
      early_1d_pct: 11.1,
      early_1d_count: 133,
      late_1d_pct: 8.2,
      late_1d_count: 98,
      within_1d_pct: 81.3,
      within_1d_count: 976,
    },
  });
  await logRun(vision.id, {
    version_label: "v0.2",
    notes: "Cut late carrier lanes",
    values: {
      shipment_volume: 1340,
      early_pct: 20.1,
      early_count: 269,
      late_pct: 9.8,
      late_count: 131,
      match_pct: 74.2,
      match_count: 994,
      early_1d_pct: 12.4,
      early_1d_count: 166,
      late_1d_pct: 6.5,
      late_1d_count: 87,
      within_1d_pct: 85.1,
      within_1d_count: 1140,
    },
  });
  await logRun(vision.id, {
    version_label: "v0.3",
    notes: "Promise window tightened",
    values: {
      shipment_volume: 1410,
      early_pct: 21.6,
      early_count: 305,
      late_pct: 7.4,
      late_count: 104,
      match_pct: 78.8,
      match_count: 1111,
      early_1d_pct: 13.2,
      early_1d_count: 186,
      late_1d_pct: 5.1,
      late_1d_count: 72,
      within_1d_pct: 88.4,
      within_1d_count: 1246,
    },
  });

  const chatter = await createModel("Metro West Sort", "amber");
  await logRun(chatter.id, {
    version_label: "alpha",
    notes: "First scored week",
    values: {
      shipment_volume: 860,
      early_pct: 14.0,
      early_count: 120,
      late_pct: 16.2,
      late_count: 139,
      match_pct: 62.0,
      match_count: 533,
      early_1d_pct: 9.1,
      early_1d_count: 78,
      late_1d_pct: 11.4,
      late_1d_count: 98,
      within_1d_pct: 74.5,
      within_1d_count: 641,
    },
  });
  await logRun(chatter.id, {
    version_label: "beta",
    notes: "Dock slotting pass",
    values: {
      shipment_volume: 920,
      early_pct: 16.8,
      early_count: 155,
      late_pct: 13.1,
      late_count: 121,
      match_pct: 68.7,
      match_count: 632,
      early_1d_pct: 10.5,
      early_1d_count: 97,
      late_1d_pct: 8.9,
      late_1d_count: 82,
      within_1d_pct: 79.8,
      within_1d_count: 734,
    },
  });
}
