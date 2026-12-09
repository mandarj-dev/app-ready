"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import confetti from "canvas-confetti";
import { toast } from "sonner";
import { deleteRunAction, upsertRunAction } from "@/lib/actions";
import {
  gradeMetricValue,
  gradeTextClass,
  metricHeading,
} from "@/lib/metric-display";
import {
  COMPUTED_METRIC_KEYS,
  RESIDUAL_PCT_KEY,
  applyMetricFormulas,
} from "@/lib/metric-formulas";
import {
  ENCOURAGEMENTS,
  type MetricDefinition,
  type RunWithMetrics,
} from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/spinner";

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

function formatStableDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso.slice(0, 16);
  const day = date.getUTCDate();
  const month = MONTHS[date.getUTCMonth()];
  const hours = String(date.getUTCHours()).padStart(2, "0");
  const minutes = String(date.getUTCMinutes()).padStart(2, "0");
  return `${month} ${day}, ${hours}:${minutes}`;
}

type DraftRow = {
  localId: string;
  runId?: string;
  version_label: string;
  notes: string;
  recorded_at?: string;
  values: Record<string, string>;
  dirty: boolean;
};

function emptyValues(metrics: MetricDefinition[]): Record<string, string> {
  return Object.fromEntries(metrics.map((m) => [m.key, ""]));
}

function toDraft(run: RunWithMetrics, metrics: MetricDefinition[]): DraftRow {
  const values = emptyValues(metrics);
  for (const metric of metrics) {
    const value = run.metrics[metric.key];
    values[metric.key] = value == null ? "" : String(value);
  }
  return {
    localId: run.id,
    runId: run.id,
    version_label: run.version_label,
    notes: run.notes,
    recorded_at: run.recorded_at,
    values: applyMetricFormulas(values),
    dirty: false,
  };
}

function blankRow(metrics: MetricDefinition[]): DraftRow {
  return {
    localId: `new-${crypto.randomUUID()}`,
    version_label: "",
    notes: "",
    values: emptyValues(metrics),
    dirty: false,
  };
}

function celebrate(onImproved: () => void) {
  const line =
    ENCOURAGEMENTS[Math.floor(Math.random() * ENCOURAGEMENTS.length)];
  toast.success(line);
  confetti({
    particleCount: 120,
    spread: 70,
    origin: { y: 0.7 },
    colors: ["#2dd4bf", "#fbbf24", "#34d399", "#60a5fa"],
  });
  onImproved();
}

const inputClass =
  "lab-input h-9 w-full min-w-[5.5rem] rounded-lg border border-transparent bg-transparent px-2 text-sm text-[var(--lab-ink)] outline-none transition focus:border-[color-mix(in_srgb,var(--lab-teal)_45%,transparent)] focus:bg-[var(--lab-panel)]";

export function VersionHistoryTable({
  modelId,
  metrics,
  runs,
  selectedMetricKeys,
  onImproved,
}: {
  modelId: string;
  metrics: MetricDefinition[];
  runs: RunWithMetrics[];
  selectedMetricKeys: string[];
  onImproved: () => void;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [savingId, setSavingId] = useState<string | null>(null);
  const [showTrimmed, setShowTrimmed] = useState(false);

  const seeded = useMemo(
    () => [...runs.map((run) => toDraft(run, metrics)), blankRow(metrics)],
    [runs, metrics],
  );
  const [rows, setRows] = useState<DraftRow[]>(seeded);

  useEffect(() => {
    setRows(seeded);
  }, [seeded]);

  const visibleMetrics = useMemo(() => {
    if (showTrimmed) return metrics;
    const selected = new Set(selectedMetricKeys);
    const filtered = metrics.filter((m) => selected.has(m.key));
    return filtered.length > 0 ? filtered : metrics;
  }, [metrics, selectedMetricKeys, showTrimmed]);

  const trimmedMetrics = useMemo(() => {
    const selected = new Set(selectedMetricKeys);
    return metrics.filter((m) => !selected.has(m.key));
  }, [metrics, selectedMetricKeys]);

  const trimmedCount = trimmedMetrics.length;

  function patchRow(localId: string, patch: Partial<DraftRow>) {
    setRows((current) =>
      current.map((row) =>
        row.localId === localId ? { ...row, ...patch, dirty: true } : row,
      ),
    );
  }

  function patchValue(localId: string, key: string, value: string) {
    if (COMPUTED_METRIC_KEYS.has(key)) return;
    setRows((current) =>
      current.map((row) => {
        if (row.localId !== localId) return row;
        const values = applyMetricFormulas(
          { ...row.values, [key]: value },
          key,
        );
        return { ...row, dirty: true, values };
      }),
    );
  }

  function ensureTrailingBlank(next: DraftRow[]) {
    const last = next[next.length - 1];
    if (last?.runId || last?.dirty || last?.version_label) {
      return [...next, blankRow(metrics)];
    }
    return next;
  }

  function saveRow(row: DraftRow) {
    setSavingId(row.localId);
    startTransition(async () => {
      // Persist every metric value on the draft — including trimmed columns —
      // so filtering never drops fields on save.
      const result = await upsertRunAction(modelId, {
        runId: row.runId,
        version_label: row.version_label,
        notes: row.notes,
        values: Object.fromEntries(
          metrics.map((metric) => {
            const value = row.values[metric.key] ?? "";
            return [metric.key, value.trim() === "" ? "" : Number(value)];
          }),
        ),
      });
      setSavingId(null);
      if (result.error) {
        toast.error(result.error);
        return;
      }
      if (result.improved) celebrate(onImproved);
      else toast.message(row.runId ? "Row updated." : "Version logged.");
      router.refresh();
    });
  }

  function removeRow(row: DraftRow) {
    if (!row.runId) {
      setRows((current) => {
        const filtered = current.filter((r) => r.localId !== row.localId);
        return ensureTrailingBlank(filtered);
      });
      return;
    }
    setSavingId(row.localId);
    startTransition(async () => {
      await deleteRunAction(modelId, row.runId!);
      setSavingId(null);
      toast.message("Version removed.");
      router.refresh();
    });
  }

  const minWidthRem = Math.max(36, 14 + visibleMetrics.length * 7);

  return (
    <section className="lab-panel">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--lab-line)] px-6 py-5">
        <div className="min-w-0 max-w-xl">
          <h2 className="font-display text-lg font-semibold tracking-tight">
            Version history
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-[var(--lab-muted)]">
            Match % + Early % + Late % = 100%. Within 1 day %/count auto-sum from
            Match + Early/Late by 1 day. Computed cells stay read-only.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {trimmedCount > 0 ? (
            <Button
              type="button"
              size="sm"
              variant={showTrimmed ? "default" : "outline"}
              onClick={() => setShowTrimmed((v) => !v)}
            >
              {showTrimmed
                ? "Hide trimmed columns"
                : `Show trimmed (${trimmedCount})`}
            </Button>
          ) : null}
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() =>
              setRows((current) =>
                ensureTrailingBlank([...current, blankRow(metrics)]),
              )
            }
          >
            Add blank row
          </Button>
        </div>
      </div>

      {visibleMetrics.length === 0 ? (
        <div className="px-6 py-12 text-center text-[var(--lab-muted)]">
          No metric columns selected. Use{" "}
          <strong className="text-[var(--lab-ink)]">With data</strong> above or
          reveal trimmed columns to edit.
        </div>
      ) : (
        <div className="lab-scroll overflow-x-auto p-2 sm:p-3">
          <table
            className="w-full border-collapse text-sm"
            style={{ minWidth: `${minWidthRem}rem` }}
          >
            <thead>
              <tr className="border-b border-[var(--lab-line)] text-left text-sm font-medium text-[color-mix(in_srgb,var(--lab-ink)_65%,transparent)]">
                <th className="sticky left-0 z-10 bg-[#12151c] px-3 py-3.5">
                  Version
                </th>
                {visibleMetrics.map((metric) => {
                  const trimmed = !selectedMetricKeys.includes(metric.key);
                  return (
                    <th key={metric.key} className="whitespace-nowrap px-3 py-3.5">
                      {metricHeading(metric)}
                      {metric.unit ? (
                        <span className="ml-1 font-normal text-[var(--lab-muted)]">
                          {metric.unit}
                        </span>
                      ) : null}
                      {trimmed ? (
                        <span className="ml-1 text-xs font-normal text-amber-200/90">
                          trimmed
                        </span>
                      ) : null}
                    </th>
                  );
                })}
                <th className="px-3 py-3.5">Notes</th>
                <th className="px-3 py-3.5">Logged</th>
                <th className="px-3 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const isSaving =
                  savingId === row.localId ||
                  (pending && savingId === row.localId);
                const canSave =
                  row.dirty &&
                  row.version_label.trim().length > 0 &&
                  Object.values(row.values).some((v) => v.trim() !== "");

                return (
                  <tr
                    key={row.localId}
                    className={
                      row.dirty
                        ? "border-b border-[var(--lab-line)] bg-[rgba(251,191,36,0.08)]"
                        : "group border-b border-[var(--lab-line)] transition hover:bg-[rgba(45,212,191,0.06)]"
                    }
                  >
                    <td
                      className={
                        row.dirty
                          ? "sticky left-0 z-10 bg-[#1a1710] px-2 py-2 align-middle"
                          : "sticky left-0 z-10 bg-[#12151c] px-2 py-2 align-middle group-hover:bg-[#151922]"
                      }
                    >
                      <input
                        value={row.version_label}
                        onChange={(e) =>
                          patchRow(row.localId, {
                            version_label: e.target.value,
                          })
                        }
                        placeholder="v0.4"
                        className={inputClass}
                      />
                    </td>
                    {visibleMetrics.map((metric) => {
                      const raw = row.values[metric.key] ?? "";
                      const numeric =
                        raw.trim() === "" ? null : Number(raw);
                      const peers = rows.map((r) => {
                        const v = r.values[metric.key];
                        return v?.trim() ? Number(v) : null;
                      });
                      const grade = gradeMetricValue(numeric, metric, peers);
                      const computed = COMPUTED_METRIC_KEYS.has(metric.key);
                      const residual = metric.key === RESIDUAL_PCT_KEY;
                      return (
                        <td key={metric.key} className="px-2 py-2 align-middle">
                          <input
                            type="number"
                            step="any"
                            value={raw}
                            readOnly={computed}
                            title={
                              computed
                                ? metric.key === "within_1d_pct"
                                  ? "Match % + Early by 1 day % + Late by 1 day %"
                                  : "Match count + Early by 1 day count + Late by 1 day count"
                                : residual
                                  ? "Auto: 100 − Match % − Early %"
                                  : undefined
                            }
                            onChange={(e) =>
                              patchValue(
                                row.localId,
                                metric.key,
                                e.target.value,
                              )
                            }
                            placeholder="—"
                            className={`${inputClass} tabular-nums font-semibold ${gradeTextClass(grade)} ${
                              computed
                                ? "cursor-default opacity-80"
                                : ""
                            }`}
                          />
                        </td>
                      );
                    })}
                    <td className="px-2 py-2 align-middle">
                      <input
                        value={row.notes}
                        onChange={(e) =>
                          patchRow(row.localId, { notes: e.target.value })
                        }
                        placeholder="What changed?"
                        className={`${inputClass} min-w-[10rem]`}
                      />
                    </td>
                    <td className="px-3 py-2 align-middle text-xs text-[var(--lab-muted)] whitespace-nowrap">
                      {row.recorded_at
                        ? formatStableDateTime(row.recorded_at)
                        : row.dirty
                          ? "Unsaved"
                          : "—"}
                    </td>
                    <td className="px-2 py-2 align-middle">
                      <div className="flex justify-end gap-2">
                        <Button
                          type="button"
                          size="sm"
                          disabled={!canSave || isSaving}
                          onClick={() => saveRow(row)}
                        >
                          {isSaving ? (
                            <Spinner label="Saving…" />
                          ) : row.runId ? (
                            "Save"
                          ) : (
                            "Add"
                          )}
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant={row.runId ? "destructive" : "ghost"}
                          disabled={isSaving || (!row.runId && !row.dirty)}
                          onClick={() => removeRow(row)}
                        >
                          {isSaving && row.runId ? (
                            <Spinner label="…" className="size-3.5" />
                          ) : row.runId ? (
                            "Delete"
                          ) : (
                            "Clear"
                          )}
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {!showTrimmed && trimmedCount > 0 ? (
        <div className="border-t border-[var(--lab-line)] px-6 py-3 text-xs text-[var(--lab-muted)]">
          {trimmedCount} metric
          {trimmedCount === 1 ? "" : "s"} hidden by filters. Reveal them to edit
          those cells — saves still keep every field on the row.
        </div>
      ) : null}
    </section>
  );
}
