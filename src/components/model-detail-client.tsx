"use client";

import { useCallback, useEffect, useState, useTransition } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { defaultMetricKeys } from "@/lib/metric-display";
import type { MetricDefinition, Model, RunWithMetrics } from "@/lib/types";
import { SiteShell } from "@/components/site-shell";
import { Scoreboard } from "@/components/scoreboard";
import { ProgressChart } from "@/components/progress-chart";
import { EddDistributionChart } from "@/components/edd-distribution-chart";
import { VersionHistoryTable } from "@/components/version-history-table";
import { ManageMetrics } from "@/components/manage-metrics";

const ENTRANCE_EASE = [0.2, 0.7, 0.2, 1] as const;

const sectionVariants = {
  hidden: { opacity: 0, y: 12 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: ENTRANCE_EASE },
  },
};

export function ModelDetailClient({
  model,
  metrics,
  runs,
}: {
  model: Model;
  metrics: MetricDefinition[];
  runs: RunWithMetrics[];
}) {
  const reduceMotion = useReducedMotion();
  const [bumpKey, setBumpKey] = useState(0);
  const [filterPending, startFilterTransition] = useTransition();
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

  const onSelectedKeysChange = useCallback((keys: string[]) => {
    startFilterTransition(() => {
      setSelectedKeys(keys);
    });
  }, []);

  return (
    <SiteShell
      title={model.name}
      subtitle="Shipment timing board — charts, inline version editing, and metric filters."
      backHref="/"
      backLabel="All models"
    >
      <motion.div
        className="flex flex-col gap-6"
        initial={reduceMotion ? false : "hidden"}
        animate="show"
        variants={{
          hidden: {},
          show: {
            transition: {
              staggerChildren: reduceMotion ? 0 : 0.07,
              delayChildren: reduceMotion ? 0 : 0.05,
            },
          },
        }}
      >
        <motion.div variants={sectionVariants}>
          <Scoreboard
            metrics={metrics}
            runs={runs}
            bumpKey={bumpKey}
            selectedKeys={selectedKeys}
          />
        </motion.div>

        <motion.div variants={sectionVariants}>
          <EddDistributionChart runs={runs} />
        </motion.div>

        <motion.div variants={sectionVariants}>
          <ProgressChart
            runs={runs}
            metrics={metrics}
            selectedKeys={selectedKeys}
            onSelectedKeysChange={onSelectedKeysChange}
            updating={filterPending}
          />
        </motion.div>
        <motion.div variants={sectionVariants}>
          <VersionHistoryTable
            modelId={model.id}
            metrics={metrics}
            runs={runs}
            selectedMetricKeys={selectedKeys}
            onImproved={onImproved}
          />
        </motion.div>
        <motion.div variants={sectionVariants}>
          <ManageMetrics modelId={model.id} metrics={metrics} />
        </motion.div>
      </motion.div>
    </SiteShell>
  );
}
