import { sql } from "@/lib/db";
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

    let latestAccuracy: number | null = null;
    let trend: ModelCard["trend"] = "none";

    if (runs.length > 0) {
      const latestId = runs[0].id;
      const prevId = runs[1]?.id;
      const latestMetrics = await sql<{ metric_key: string; value: number }>(
        "select metric_key, value from run_metrics where run_id = $1",
        [latestId],
      );
      const acc = latestMetrics.find((m) => m.metric_key === "accuracy");
      latestAccuracy = acc ? Number(acc.value) : null;

      if (prevId && latestAccuracy != null) {
        const prevMetrics = await sql<{ metric_key: string; value: number }>(
          "select metric_key, value from run_metrics where run_id = $1",
          [prevId],
        );
        const prevAcc = prevMetrics.find((m) => m.metric_key === "accuracy");
        if (prevAcc) {
          const prev = Number(prevAcc.value);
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

  const vision = await createModel("Vision Scout", "teal");
  await logRun(vision.id, {
    version_label: "v0.1",
    notes: "Baseline eval on holdout set",
    values: { accuracy: 71.2, loss: 0.84, latency: 142 },
  });
  await logRun(vision.id, {
    version_label: "v0.2",
    notes: "More augmentations",
    values: { accuracy: 76.5, loss: 0.61, latency: 138 },
  });
  await logRun(vision.id, {
    version_label: "v0.3",
    notes: "Bigger backbone",
    values: { accuracy: 81.4, loss: 0.48, latency: 151 },
  });

  const chatter = await createModel("Chatter Box", "amber");
  await logRun(chatter.id, {
    version_label: "alpha",
    notes: "First scored checkpoint",
    values: { accuracy: 62.0, loss: 1.12, latency: 88 },
  });
  await logRun(chatter.id, {
    version_label: "beta",
    notes: "Prompt tuning pass",
    values: { accuracy: 68.7, loss: 0.93, latency: 79 },
  });
}
