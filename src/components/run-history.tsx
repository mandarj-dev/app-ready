import { deleteRunAction } from "@/lib/actions";
import type { MetricDefinition, RunWithMetrics } from "@/lib/types";
import { Button } from "@/components/ui/button";

export function RunHistory({
  modelId,
  runs,
  metrics,
}: {
  modelId: string;
  runs: RunWithMetrics[];
  metrics: MetricDefinition[];
}) {
  const ordered = [...runs].reverse();

  return (
    <div className="rounded-2xl border border-[var(--lab-ink)]/10 bg-white/70 p-5">
      <h2 className="font-display text-2xl text-[var(--lab-ink)]">
        Run history
      </h2>
      {ordered.length === 0 ? (
        <p className="mt-3 text-sm text-[var(--lab-muted)]">
          Empty journal — your first experiment lands here.
        </p>
      ) : (
        <ul className="mt-4 space-y-3">
          {ordered.map((run) => (
            <li
              key={run.id}
              className="rounded-xl border border-[var(--lab-ink)]/8 bg-[var(--lab-wash)] px-4 py-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-display text-xl text-[var(--lab-ink)]">
                    {run.version_label}
                  </p>
                  <p className="text-xs text-[var(--lab-muted)]">
                    {new Date(run.recorded_at).toLocaleString()}
                  </p>
                  {run.notes ? (
                    <p className="mt-2 text-sm text-[var(--lab-ink)]/80">
                      {run.notes}
                    </p>
                  ) : null}
                  <div className="mt-2 flex flex-wrap gap-2 text-sm">
                    {metrics.map((metric) =>
                      run.metrics[metric.key] == null ? null : (
                        <span
                          key={metric.key}
                          className="rounded-md bg-white px-2 py-1 tabular-nums text-[var(--lab-ink)]"
                        >
                          {metric.label}: {run.metrics[metric.key]}
                          {metric.unit ? metric.unit : ""}
                        </span>
                      ),
                    )}
                  </div>
                </div>
                <form action={deleteRunAction.bind(null, modelId, run.id)}>
                  <Button type="submit" variant="ghost" size="sm">
                    Delete
                  </Button>
                </form>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
