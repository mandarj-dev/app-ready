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
    <div className="lab-panel overflow-hidden">
      <div className="border-b border-[var(--lab-line)] px-4 py-3.5">
        <h2 className="font-display text-[17px] font-semibold tracking-tight">
          Metrics
        </h2>
        <p className="mt-1 text-sm text-[var(--lab-muted)]">
          Add or remove fields — charts and forms update for new runs.
        </p>
      </div>
      <div className="p-4">
        <ul className="mb-5 space-y-2">
          {metrics.map((metric) => (
            <li
              key={metric.id}
              className="flex items-center justify-between gap-3 rounded-xl border border-[var(--lab-line)] bg-[var(--lab-panel-2)] px-3 py-2"
            >
              <div>
                <p className="font-medium">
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
            <Input
              id="label"
              name="label"
              required
              placeholder="F1"
              className="lab-input border-[var(--lab-line)] bg-[#0d1016]"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="key">Key (optional)</Label>
            <Input
              id="key"
              name="key"
              placeholder="f1"
              className="lab-input border-[var(--lab-line)] bg-[#0d1016]"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="unit">Unit</Label>
            <Input
              id="unit"
              name="unit"
              placeholder="%"
              className="lab-input border-[var(--lab-line)] bg-[#0d1016]"
            />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="higher_is_better">Direction</Label>
            <select
              id="higher_is_better"
              name="higher_is_better"
              defaultValue="true"
              className="lab-input flex h-10 w-full rounded-lg border border-[var(--lab-line)] bg-[#0d1016] px-3 text-sm"
            >
              <option value="true">Higher is better</option>
              <option value="false">Lower is better</option>
            </select>
          </div>
          {state?.error ? (
            <p className="text-sm text-[var(--destructive)] sm:col-span-2" role="alert">
              {state.error}
            </p>
          ) : null}
          <Button
            type="submit"
            disabled={pending}
            className="sm:col-span-2 bg-[var(--lab-teal)] font-semibold text-[var(--primary-foreground)] hover:brightness-110"
          >
            {pending ? "Adding…" : "Add metric"}
          </Button>
        </form>
      </div>
    </div>
  );
}
