"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { addMetricAction, deleteMetricAction } from "@/lib/actions";
import type { MetricDefinition } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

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
    <div className="rounded-2xl border border-[var(--lab-ink)]/10 bg-white/70 p-5">
      <h2 className="font-display text-2xl text-[var(--lab-ink)]">
        Metrics
      </h2>
      <p className="mb-4 text-sm text-[var(--lab-muted)]">
        Add or remove fields — charts and forms update for new runs.
      </p>
      <ul className="mb-5 space-y-2">
        {metrics.map((metric) => (
          <li
            key={metric.id}
            className="flex items-center justify-between gap-3 rounded-xl bg-[var(--lab-wash)] px-3 py-2"
          >
            <div>
              <p className="font-medium text-[var(--lab-ink)]">
                {metric.label}
                {metric.unit ? ` (${metric.unit})` : ""}
              </p>
              <p className="text-xs text-[var(--lab-muted)]">
                {metric.key} ·{" "}
                {metric.higher_is_better ? "higher is better" : "lower is better"}
              </p>
            </div>
            <form action={deleteMetricAction.bind(null, modelId, metric.id)}>
              <Button type="submit" variant="ghost" size="sm">
                Remove
              </Button>
            </form>
          </li>
        ))}
      </ul>
      <form action={action} className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="label">New metric label</Label>
          <Input id="label" name="label" required placeholder="F1" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="key">Key (optional)</Label>
          <Input id="key" name="key" placeholder="f1" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="unit">Unit</Label>
          <Input id="unit" name="unit" placeholder="%" />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="higher_is_better">Direction</Label>
          <select
            id="higher_is_better"
            name="higher_is_better"
            defaultValue="true"
            className="flex h-10 w-full rounded-lg border border-input bg-white px-3 text-sm"
          >
            <option value="true">Higher is better</option>
            <option value="false">Lower is better</option>
          </select>
        </div>
        {state?.error ? (
          <p className="text-sm text-rose-600 sm:col-span-2" role="alert">
            {state.error}
          </p>
        ) : null}
        <Button
          type="submit"
          disabled={pending}
          className="sm:col-span-2 bg-[var(--lab-ink)] text-white hover:bg-[var(--lab-ink)]/90"
        >
          {pending ? "Adding…" : "Add metric"}
        </Button>
      </form>
    </div>
  );
}
