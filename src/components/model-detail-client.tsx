"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { deleteModelAction } from "@/lib/actions";
import { defaultMetricKeys } from "@/lib/metric-display";
import type { MetricDefinition, Model, RunWithMetrics } from "@/lib/types";
import { SiteShell } from "@/components/site-shell";
import { Scoreboard } from "@/components/scoreboard";
import { ProgressChart } from "@/components/progress-chart";
import { EddDistributionChart } from "@/components/edd-distribution-chart";
import { VersionHistoryTable } from "@/components/version-history-table";
import { ManageMetrics } from "@/components/manage-metrics";
import { MetricFilterBar } from "@/components/metric-filter-bar";
import { ArrowLeft, Trash2 } from "lucide-react";
import { PendingSubmitButton } from "@/components/pending-submit-button";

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
  const [selectedKeys, setSelectedKeys] = useState<string[]>(() =>
    defaultMetricKeys(metrics, runs),
  );

  useEffect(() => {
    const valid = new Set(metrics.map((m) => m.key));
    setSelectedKeys((current) => {
      const kept = current.filter((k) => valid.has(k));
      if (kept.length > 0) return kept;
      return defaultMetricKeys(metrics, runs);
    });
  }, [metrics, runs]);

  const onImproved = useCallback(() => {
    setBumpKey((k) => k + 1);
  }, []);

  return (
    <SiteShell
      title={model.name}
      subtitle="Shipment timing board — charts, inline version editing, and metric filters."
      actions={
        <form action={deleteModelAction.bind(null, model.id)}>
          <PendingSubmitButton
            variant="destructive"
            size="sm"
            pendingLabel="Deleting…"
            idleIcon={<Trash2 className="size-3.5" aria-hidden />}
          >
            Delete model
          </PendingSubmitButton>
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
          className="inline-flex items-center gap-1.5 cursor-pointer text-sm font-semibold text-[var(--lab-teal)] hover:underline"
        >
          <ArrowLeft className="size-3.5" aria-hidden />
          All models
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
        <motion.div
          variants={{ hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0 } }}
        >
          <Scoreboard
            metrics={metrics}
            runs={runs}
            bumpKey={bumpKey}
            selectedKeys={selectedKeys}
          />
        </motion.div>

        <motion.div
          variants={{ hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0 } }}
        >
          <section className="lab-panel p-5 sm:p-6">
            <div className="mb-4">
              <h2 className="font-display text-lg font-semibold tracking-tight">
                Metric filters
              </h2>
              <p className="mt-1.5 text-sm text-[var(--lab-muted)]">
                Defaults to rates that already have values. Chart lines and
                table columns stay in sync.
              </p>
            </div>
            <MetricFilterBar
              metrics={metrics}
              runs={runs}
              selectedKeys={selectedKeys}
              onChange={setSelectedKeys}
              label="Active metrics"
            />
          </section>
        </motion.div>

        <motion.div
          variants={{ hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0 } }}
        >
          <EddDistributionChart runs={runs} />
        </motion.div>

        <motion.div
          variants={{ hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0 } }}
        >
          <ProgressChart
            runs={runs}
            metrics={metrics}
            selectedKeys={selectedKeys}
          />
        </motion.div>
        <motion.div
          variants={{ hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0 } }}
        >
          <VersionHistoryTable
            modelId={model.id}
            metrics={metrics}
            runs={runs}
            selectedMetricKeys={selectedKeys}
            onImproved={onImproved}
          />
        </motion.div>
        <motion.div
          variants={{ hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0 } }}
        >
          <ManageMetrics modelId={model.id} metrics={metrics} />
        </motion.div>
      </motion.div>
    </SiteShell>
  );
}
