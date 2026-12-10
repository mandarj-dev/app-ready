import { sql } from "@/lib/db";
import {
  ACCURACY_ALIAS_KEY,
  MATCH_KEY,
  WITHIN_1D_KEY,
  syncAccuracyAlias,
} from "@/lib/metric-display";
import {
  DEFAULT_METRICS,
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

    let latestMatchPct: number | null = null;
    let within1dPct: number | null = null;
    let matchDelta: number | null = null;
    let matchHistory: number[] = [];
    let latestVersionLabel: string | null = null;
    let latestRecordedAt: string | null = null;
    let trend: ModelCard["trend"] = "none";

    if (runs.length > 0) {
      latestVersionLabel = runs[0].version_label;
      latestRecordedAt = runs[0].recorded_at;

      const matchRows = await sql<{ value: number; recorded_at: string }>(
        `select rm.value, r.recorded_at
         from run_metrics rm
         join runs r on r.id = rm.run_id
         where r.model_id = $1 and rm.metric_key = $2
         order by r.recorded_at asc`,
        [model.id, MATCH_KEY],
      );
      matchHistory = matchRows
        .map((row) => Number(row.value))
        .filter((value) => !Number.isNaN(value))
        .slice(-8);

      const latestId = runs[0].id;
      const latestMetrics = await sql<{ metric_key: string; value: number }>(
        "select metric_key, value from run_metrics where run_id = $1",
        [latestId],
      );
      const bag = syncAccuracyAlias(
        Object.fromEntries(
          latestMetrics.map((m) => [m.metric_key, Number(m.value)]),
        ),
      );
      latestMatchPct = bag[MATCH_KEY] ?? null;
      within1dPct = bag[WITHIN_1D_KEY] ?? null;

      if (matchHistory.length >= 2) {
        const prev = matchHistory[matchHistory.length - 2];
        const latest = matchHistory[matchHistory.length - 1];
        matchDelta = latest - prev;
        trend =
          latest > prev + 0.05
            ? "up"
            : latest < prev - 0.05
              ? "down"
              : "flat";
      }
    }

    cards.push({
      ...model,
      latestMatchPct,
      within1dPct,
      matchDelta,
      matchHistory,
      latestVersionLabel,
      latestRecordedAt,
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

/** Copy legacy accuracy values onto within_1d_pct and drop the accuracy field. */
async function migrateAccuracyToWithin1d(modelId: string): Promise<void> {
  const accuracyDef = (
    await sql(
      "select id from metric_definitions where model_id = $1 and key = $2",
      [modelId, ACCURACY_ALIAS_KEY],
    )
  )[0];
  if (!accuracyDef) return;

  const runs = (
    await sql("select id from runs where model_id = $1", [modelId])
  ).map((row) => String(row.id));

  for (const runId of runs) {
    const rows = await sql<{ metric_key: string; value: number }>(
      "select metric_key, value from run_metrics where run_id = $1",
      [runId],
    );
    const accuracy = rows.find((r) => r.metric_key === ACCURACY_ALIAS_KEY);
    const within = rows.find((r) => r.metric_key === WITHIN_1D_KEY);
    if (accuracy && !within) {
      await sql(
        `insert into run_metrics (id, run_id, metric_key, value)
         values ($1, $2, $3, $4)
         on conflict (run_id, metric_key) do update set value = excluded.value`,
        [crypto.randomUUID(), runId, WITHIN_1D_KEY, Number(accuracy.value)],
      );
    }
    await sql(
      "delete from run_metrics where run_id = $1 and metric_key = $2",
      [runId, ACCURACY_ALIAS_KEY],
    );
  }

  await sql("delete from metric_definitions where id = $1", [
    String(accuracyDef.id),
  ]);
}

/** Keep stock metric direction + labels aligned with DEFAULT_METRICS. */
async function syncDefaultMetricDefs(modelId: string): Promise<void> {
  for (const metric of DEFAULT_METRICS) {
    await sql(
      `update metric_definitions
       set higher_is_better = $1, label = $2, unit = $3
       where model_id = $4 and key = $5`,
      [
        metric.higher_is_better,
        metric.label,
        metric.unit,
        modelId,
        metric.key,
      ],
    );
  }
}

/** Ensure shipment default metrics exist on a model (idempotent). */
export async function ensureDefaultMetrics(modelId: string): Promise<MetricDefinition[]> {
  await migrateAccuracyToWithin1d(modelId);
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
  await syncDefaultMetricDefs(modelId);
  return (await listMetrics(modelId)).filter(
    (m) => m.key !== ACCURACY_ALIAS_KEY,
  );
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
    metrics: syncAccuracyAlias(byRun.get(run.id) ?? {}),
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
      within_1d_pct: 88.7,
      within_1d_count: 1064,
    },
  });
  await logRun(vision.id, {
    version_label: "v0.2",
    notes: "Cut late carrier lanes",
    values: {
      shipment_volume: 1340,
      early_pct: 20.1,
      early_count: 269,
      late_pct: 5.7,
      late_count: 76,
      match_pct: 74.2,
      match_count: 994,
      early_1d_pct: 12.4,
      early_1d_count: 166,
      late_1d_pct: 6.5,
      late_1d_count: 87,
      within_1d_pct: 93.1,
      within_1d_count: 1247,
    },
  });
  await logRun(vision.id, {
    version_label: "v0.3",
    notes: "Promise window tightened",
    values: {
      shipment_volume: 1410,
      early_pct: 13.8,
      early_count: 195,
      late_pct: 7.4,
      late_count: 104,
      match_pct: 78.8,
      match_count: 1111,
      early_1d_pct: 13.2,
      early_1d_count: 186,
      late_1d_pct: 5.1,
      late_1d_count: 72,
      within_1d_pct: 97.1,
      within_1d_count: 1369,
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
      late_pct: 24.0,
      late_count: 206,
      match_pct: 62.0,
      match_count: 533,
      early_1d_pct: 9.1,
      early_1d_count: 78,
      late_1d_pct: 11.4,
      late_1d_count: 98,
      within_1d_pct: 82.5,
      within_1d_count: 709,
    },
  });
  await logRun(chatter.id, {
    version_label: "beta",
    notes: "Dock slotting pass",
    values: {
      shipment_volume: 920,
      early_pct: 16.8,
      early_count: 155,
      late_pct: 14.5,
      late_count: 133,
      match_pct: 68.7,
      match_count: 632,
      early_1d_pct: 10.5,
      early_1d_count: 97,
      late_1d_pct: 8.9,
      late_1d_count: 82,
      within_1d_pct: 88.1,
      within_1d_count: 811,
    },
  });
}
