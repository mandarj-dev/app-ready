"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { addMetricAction, deleteMetricAction } from "@/lib/actions";
import type { MetricDefinition } from "@/lib/types";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PendingSubmitButton } from "@/components/pending-submit-button";
import { Spinner } from "@/components/spinner";

export function ManageMetrics({
  modelId,
  metrics,
}: {
  modelId: string;
  metrics: MetricDefinition[];
}) {
  const router = useRouter();
  const boundAdd = addMetricAction.bind(null, modelId);
  const [state, action, pending] = useActionState(boundAdd, null);

  useEffect(() => {
    if (state && !state.error) {
      router.refresh();
    }
  }, [state, router]);

  return (
    <section className="lab-panel">
      <div className="border-b border-[var(--lab-line)] px-6 py-5">
        <h2 className="font-display text-lg font-semibold tracking-tight">
          Metrics
        </h2>
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[var(--lab-muted)]">
          Add or remove fields — charts and forms update for new runs.
        </p>
      </div>

      <div className="grid gap-8 p-6 lg:grid-cols-2 lg:gap-10">
        <div>
          <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--lab-muted)]">
            Active metrics
          </p>
          <ul className="space-y-4">
            {metrics.map((metric) => (
              <li
                key={metric.id}
                className="flex flex-col gap-3 rounded-xl border border-[var(--lab-line)] bg-[var(--lab-panel-2)] px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-5"
              >
                <div className="min-w-0">
                  <p className="font-medium leading-snug">
                    {metric.label}
                    {metric.unit ? ` (${metric.unit})` : ""}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--lab-muted)]">
                    {metric.key} ·{" "}
                    {metric.higher_is_better
                      ? "higher is better"
                      : "lower is better"}
                  </p>
                </div>
                <form
                  action={deleteMetricAction.bind(null, modelId, metric.id)}
                  className="shrink-0"
                >
                  <PendingSubmitButton
                    variant="destructive"
                    size="sm"
                    pendingLabel="Removing…"
                    idleIcon={<Trash2 className="size-3.5" aria-hidden />}
                  >
                    Remove
                  </PendingSubmitButton>
                </form>
              </li>
            ))}
            {metrics.length === 0 ? (
              <li className="rounded-xl border border-dashed border-[var(--lab-line)] px-4 py-6 text-sm text-[var(--lab-muted)]">
                No metrics yet — add one on the right.
              </li>
            ) : null}
          </ul>
        </div>

        <form action={action} className="flex flex-col gap-5">
          <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--lab-muted)]">
            Add metric
          </p>
          <div className="space-y-2">
            <Label htmlFor="label">New metric label</Label>
            <Input
              id="label"
              name="label"
              required
              placeholder="F1"
              className="lab-input h-11 border-[var(--lab-line)] bg-[#0d1016]"
            />
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="key">Key (optional)</Label>
              <Input
                id="key"
                name="key"
                placeholder="f1"
                className="lab-input h-11 border-[var(--lab-line)] bg-[#0d1016]"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="unit">Unit</Label>
              <Input
                id="unit"
                name="unit"
                placeholder="e.g. %, ms, $, pts"
                className="lab-input h-11 border-[var(--lab-line)] bg-[#0d1016] placeholder:text-[var(--lab-muted)]/70"
              />
              <p className="text-[11px] leading-relaxed text-[var(--lab-muted)]">
                Value types: % rates, ms latency, $ cost, pts score — leave blank for plain counts.
              </p>
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="higher_is_better">Direction</Label>
            <select
              id="higher_is_better"
              name="higher_is_better"
              defaultValue="true"
              className="lab-input flex h-11 w-full rounded-lg border border-[var(--lab-line)] bg-[#0d1016] px-3 text-sm"
            >
              <option value="true">Higher is better</option>
              <option value="false">Lower is better</option>
            </select>
          </div>
          {state?.error ? (
            <p className="text-sm text-[var(--destructive)]" role="alert">
              {state.error}
            </p>
          ) : null}
          <Button type="submit" size="lg" disabled={pending} className="mt-1 w-full">
            {pending ? (
              <Spinner label="Adding…" />
            ) : (
              <>
                <Plus className="size-4" aria-hidden />
                Add metric
              </>
            )}
          </Button>
        </form>
      </div>
    </section>
  );
}
