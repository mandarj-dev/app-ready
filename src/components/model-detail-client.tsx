"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { deleteModelAction } from "@/lib/actions";
import type { MetricDefinition, Model, RunWithMetrics } from "@/lib/types";
import { SiteShell } from "@/components/site-shell";
import { Scoreboard } from "@/components/scoreboard";
import { ProgressChart } from "@/components/progress-chart";
import { VersionHistoryTable } from "@/components/version-history-table";
import { ManageMetrics } from "@/components/manage-metrics";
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
    <SiteShell
      title={model.name}
      subtitle="Progress stage with live metrics. Edit versions below to update the chart."
      active="Models"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/"
          className="text-sm font-semibold text-[var(--lab-teal)] hover:underline"
        >
          ← All models
        </Link>
        <form action={deleteModelAction.bind(null, model.id)}>
          <Button
            type="submit"
            variant="outline"
            className="border-rose-500/30 text-rose-300 hover:bg-rose-500/10"
          >
            Delete model
          </Button>
        </form>
      </div>

      <div className="grid gap-3.5 xl:grid-cols-[1.65fr_0.9fr]">
        <div className="space-y-3.5">
          <Scoreboard metrics={metrics} runs={runs} bumpKey={bumpKey} />
          <ProgressChart runs={runs} metrics={metrics} />
          <VersionHistoryTable
            modelId={model.id}
            metrics={metrics}
            runs={runs}
            onImproved={onImproved}
          />
        </div>
        <ManageMetrics modelId={model.id} metrics={metrics} />
      </div>
    </SiteShell>
  );
}
