"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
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
      subtitle="Shipment timing board — charts, version table, and drawer logging."
      active="Models"
      actions={
        <form action={deleteModelAction.bind(null, model.id)}>
          <Button
            type="submit"
            variant="outline"
            className="h-10 cursor-pointer border-rose-500/30 px-4 text-rose-300 hover:bg-rose-500/10"
          >
            Delete model
          </Button>
        </form>
      }
    >
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="mb-6"
      >
        <Link
          href="/"
          className="inline-flex cursor-pointer text-sm font-semibold text-[var(--lab-teal)] hover:underline"
        >
          ← All models
        </Link>
      </motion.div>

      <motion.div
        className="flex flex-col gap-8"
        initial="hidden"
        animate="show"
        variants={{
          hidden: {},
          show: { transition: { staggerChildren: 0.08 } },
        }}
      >
        <motion.div variants={{ hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0 } }}>
          <Scoreboard metrics={metrics} runs={runs} bumpKey={bumpKey} />
        </motion.div>
        <motion.div variants={{ hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0 } }}>
          <ProgressChart runs={runs} metrics={metrics} />
        </motion.div>
        <motion.div variants={{ hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0 } }}>
          <VersionHistoryTable
            modelId={model.id}
            metrics={metrics}
            runs={runs}
            onImproved={onImproved}
          />
        </motion.div>
        <motion.div variants={{ hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0 } }}>
          <ManageMetrics modelId={model.id} metrics={metrics} />
        </motion.div>
      </motion.div>
    </SiteShell>
  );
}
