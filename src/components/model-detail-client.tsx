"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { deleteModelAction } from "@/lib/actions";
import type { MetricDefinition, Model, RunWithMetrics } from "@/lib/types";
import { SiteShell } from "@/components/site-shell";
import { Scoreboard } from "@/components/scoreboard";
import { ProgressChart } from "@/components/progress-chart";
import { LogRunForm } from "@/components/log-run-form";
import { ManageMetrics } from "@/components/manage-metrics";
import { RunHistory } from "@/components/run-history";
import { Button } from "@/components/ui/button";

export function ModelDetailClient({
  model,
  metrics,
  runs,
}: {
  model: Model;
  metrics: MetricDefinition[];
  runs: RunWithMetrics[];
}) {
  const [bumpKey, setBumpKey] = useState(0);
  const onImproved = useCallback(() => {
    setBumpKey((k) => k + 1);
  }, []);

  return (
    <SiteShell subtitle={`${model.name} — arcade scoreboard + experiment journal.`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/"
          className="text-sm font-medium text-[var(--lab-teal)] hover:underline"
        >
          ← All models
        </Link>
        <form action={deleteModelAction.bind(null, model.id)}>
          <Button
            type="submit"
            variant="outline"
            className="border-rose-300 text-rose-700"
          >
            Delete model
          </Button>
        </form>
      </div>

      <Scoreboard metrics={metrics} runs={runs} bumpKey={bumpKey} />
      <ProgressChart runs={runs} metrics={metrics} />

      <div className="grid gap-6 lg:grid-cols-2">
        <LogRunForm
          modelId={model.id}
          metrics={metrics}
          onImproved={onImproved}
        />
        <ManageMetrics modelId={model.id} metrics={metrics} />
      </div>

      <RunHistory modelId={model.id} runs={runs} metrics={metrics} />
    </SiteShell>
  );
}
