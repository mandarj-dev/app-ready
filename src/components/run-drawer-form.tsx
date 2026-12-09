"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import confetti from "canvas-confetti";
import { toast } from "sonner";
import { upsertRunAction } from "@/lib/actions";
import {
  COMPUTED_METRIC_KEYS,
  RESIDUAL_PCT_KEY,
  applyMetricFormulas,
  partitionSumLabel,
} from "@/lib/metric-formulas";
import { metricHeading } from "@/lib/metric-display";
import { ENCOURAGEMENTS, type MetricDefinition, type RunWithMetrics } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/spinner";

function celebrate() {
  const line = ENCOURAGEMENTS[Math.floor(Math.random() * ENCOURAGEMENTS.length)];
  toast.success(line);
  confetti({
    particleCount: 110,
    spread: 70,
    origin: { y: 0.7 },
    colors: ["#2dd4bf", "#fbbf24", "#34d399", "#60a5fa"],
  });
}

const GROUP_KEYS = [
  { title: "Volume", keys: ["shipment_volume"] },
  {
    title: "Early / Late / Match",
    keys: ["early_pct", "early_count", "late_pct", "late_count", "match_pct", "match_count"],
  },
  {
    title: "Within 1 day",
    keys: [
      "early_1d_pct",
      "early_1d_count",
      "late_1d_pct",
      "late_1d_count",
      "within_1d_pct",
      "within_1d_count",
    ],
  },
] as const;

export function RunDrawerForm({
  open,
  onClose,
  modelId,
  metrics,
  editing,
  onImproved,
}: {
  open: boolean;
  onClose: () => void;
  modelId: string;
  metrics: MetricDefinition[];
  editing: RunWithMetrics | null;
  onImproved: () => void;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [version, setVersion] = useState("");
  const [notes, setNotes] = useState("");
  const [values, setValues] = useState<Record<string, string>>({});

  const grouped = useMemo(() => {
    const byKey = new Map(metrics.map((m) => [m.key, m]));
    const used = new Set<string>();
    const sections: { title: string; items: MetricDefinition[] }[] =
      GROUP_KEYS.map((group) => {
        const items = group.keys
          .map((key) => byKey.get(key))
          .filter((m): m is MetricDefinition => Boolean(m));
        items.forEach((m) => used.add(m.key));
        return { title: group.title, items };
      });
    const custom = metrics.filter((m) => !used.has(m.key));
    if (custom.length) sections.push({ title: "Custom metrics", items: custom });
    return sections.filter((s) => s.items.length > 0);
  }, [metrics]);

  useEffect(() => {
    if (!open) return;
    setVersion(editing?.version_label ?? "");
    setNotes(editing?.notes ?? "");
    const next: Record<string, string> = {};
    for (const metric of metrics) {
      const v = editing?.metrics[metric.key];
      next[metric.key] = v == null ? "" : String(v);
    }
    setValues(applyMetricFormulas(next));
  }, [open, editing, metrics]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  function save() {
    startTransition(async () => {
      const result = await upsertRunAction(modelId, {
        runId: editing?.id,
        version_label: version,
        notes,
        values: Object.fromEntries(
          Object.entries(values).map(([key, value]) => [
            key,
            value.trim() === "" ? "" : Number(value),
          ]),
        ),
      });
      if (result.error) {
        toast.error(result.error);
        return;
      }
      if (result.improved) {
        celebrate();
        onImproved();
      } else {
        toast.message(editing ? "Version updated." : "Version logged.");
      }
      onClose();
      router.refresh();
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <button
        type="button"
        aria-label="Close drawer"
        className="absolute inset-0 cursor-pointer bg-black/50 backdrop-blur-[2px]"
        onClick={onClose}
      />
      <aside className="relative z-10 flex h-full w-full max-w-md animate-in slide-in-from-right duration-300 flex-col border-l border-[rgba(255,255,255,0.1)] bg-[var(--lab-panel)]">
        <div className="border-b border-[var(--lab-line)] px-6 py-5">
          <h2 className="font-display text-lg font-semibold tracking-tight">
            {editing ? "Edit version" : "Add version"}
          </h2>
          <p className="mt-1.5 text-sm text-[var(--lab-muted)]">
            Match + Early + Late = 100%. Within 1 day auto-sums Match + Early/Late by 1 day.
          </p>
        </div>

        <div className="lab-scroll flex-1 space-y-6 overflow-y-auto px-6 py-5">
          <div className="space-y-2">
            <Label htmlFor="drawer-version">Version</Label>
            <Input
              id="drawer-version"
              value={version}
              onChange={(e) => setVersion(e.target.value)}
              placeholder="v0.4"
              className="lab-input h-11 cursor-text border-[var(--lab-line)] bg-[var(--lab-panel)]"
            />
          </div>

          {partitionSumLabel(values) ? (
            <p className="rounded-lg border border-[var(--lab-line)] bg-[var(--lab-panel-2)] px-3 py-2 text-xs font-medium text-[var(--lab-teal)]">
              {partitionSumLabel(values)}
            </p>
          ) : null}

          {grouped.map((group) => (
            <div key={group.title} className="space-y-3">
              <p className="text-sm font-medium text-[var(--lab-ink)]">
                {group.title}
              </p>
              <div className="grid gap-4 sm:grid-cols-2">
                {group.items.map((metric) => {
                  const computed = COMPUTED_METRIC_KEYS.has(metric.key);
                  const residual = metric.key === RESIDUAL_PCT_KEY;
                  return (
                    <div key={metric.key} className="space-y-2">
                      <Label htmlFor={`drawer-${metric.key}`}>
                        {metricHeading(metric)}
                        {metric.unit ? ` (${metric.unit})` : ""}
                        {computed ? " · auto" : residual ? " · residual" : ""}
                      </Label>
                      <Input
                        id={`drawer-${metric.key}`}
                        type="number"
                        step="any"
                        value={values[metric.key] ?? ""}
                        readOnly={computed}
                        title={
                          computed
                            ? "Calculated from Match + Early/Late by 1 day"
                            : residual
                              ? "Auto: 100 − Match % − Early %"
                              : undefined
                        }
                        onChange={(e) => {
                          if (computed) return;
                          const key = metric.key;
                          const value = e.target.value;
                          setValues((v) =>
                            applyMetricFormulas({ ...v, [key]: value }, key),
                          );
                        }}
                        className={`lab-input h-11 border-[var(--lab-line)] bg-[var(--lab-panel)] ${
                          computed ? "cursor-default opacity-80" : "cursor-text"
                        }`}
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          ))}

          <div className="space-y-2">
            <Label htmlFor="drawer-notes">Notes</Label>
            <Input
              id="drawer-notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="What changed?"
              className="lab-input h-11 cursor-text border-[var(--lab-line)] bg-[var(--lab-panel)]"
            />
          </div>
        </div>

        <div className="flex gap-3 border-t border-[var(--lab-line)] px-6 py-4">
          <Button
            type="button"
            variant="outline"
            size="lg"
            className="flex-1"
            onClick={onClose}
            disabled={pending}
          >
            Cancel
          </Button>
          <Button
            type="button"
            size="lg"
            className="flex-1"
            onClick={save}
            disabled={pending || !version.trim()}
          >
            {pending ? (
              <Spinner label="Saving…" />
            ) : editing ? (
              "Save changes"
            ) : (
              "Log version"
            )}
          </Button>
        </div>
      </aside>
    </div>
  );
}
