"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import confetti from "canvas-confetti";
import { toast } from "sonner";
import { deleteRunAction, upsertRunAction } from "@/lib/actions";
import {
  ENCOURAGEMENTS,
  type MetricDefinition,
  type RunWithMetrics,
} from "@/lib/types";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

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
    values,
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
    colors: ["#0d9488", "#d97706", "#65a30d", "#0284c7"],
  });
  onImproved();
}

export function VersionHistoryTable({
  modelId,
  metrics,
  runs,
  onImproved,
}: {
  modelId: string;
  metrics: MetricDefinition[];
  runs: RunWithMetrics[];
  onImproved: () => void;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [savingId, setSavingId] = useState<string | null>(null);

  const seeded = useMemo(
    () => [...runs.map((run) => toDraft(run, metrics)), blankRow(metrics)],
    [runs, metrics],
  );
  const [rows, setRows] = useState<DraftRow[]>(seeded);

  useEffect(() => {
    setRows(seeded);
  }, [seeded]);

  function patchRow(localId: string, patch: Partial<DraftRow>) {
    setRows((current) =>
      current.map((row) =>
        row.localId === localId ? { ...row, ...patch, dirty: true } : row,
      ),
    );
  }

  function patchValue(localId: string, key: string, value: string) {
    setRows((current) =>
      current.map((row) =>
        row.localId === localId
          ? {
              ...row,
              dirty: true,
              values: { ...row.values, [key]: value },
            }
          : row,
      ),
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
      const result = await upsertRunAction(modelId, {
        runId: row.runId,
        version_label: row.version_label,
        notes: row.notes,
        values: Object.fromEntries(
          Object.entries(row.values).map(([key, value]) => [
            key,
            value.trim() === "" ? "" : Number(value),
          ]),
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

  return (
    <section className="overflow-hidden rounded-2xl border border-[var(--lab-ink)]/10 bg-white/85 shadow-[0_18px_40px_-28px_rgba(15,23,42,0.45)]">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[var(--lab-ink)]/8 px-5 py-4">
        <div>
          <h2 className="font-display text-2xl text-[var(--lab-ink)]">
            Version history
          </h2>
          <p className="text-sm text-[var(--lab-muted)]">
            Edit cells like a spreadsheet — save a row to plot it on the chart.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          className="border-[var(--lab-ink)]/15"
          onClick={() =>
            setRows((current) => ensureTrailingBlank([...current, blankRow(metrics)]))
          }
        >
          Add blank row
        </Button>
      </div>

      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="min-w-[8rem]">Version</TableHead>
              {metrics.map((metric) => (
                <TableHead key={metric.id} className="min-w-[7rem]">
                  {metric.label}
                  {metric.unit ? (
                    <span className="ml-1 font-normal text-[var(--lab-muted)]">
                      ({metric.unit})
                    </span>
                  ) : null}
                </TableHead>
              ))}
              <TableHead className="min-w-[12rem]">Notes</TableHead>
              <TableHead className="min-w-[9rem]">Logged</TableHead>
              <TableHead className="min-w-[10rem] text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row) => {
              const isSaving = savingId === row.localId || (pending && savingId === row.localId);
              const canSave =
                row.dirty &&
                row.version_label.trim().length > 0 &&
                Object.values(row.values).some((v) => v.trim() !== "");

              return (
                <TableRow
                  key={row.localId}
                  className={
                    row.dirty
                      ? "bg-[var(--lab-amber)]/8 hover:bg-[var(--lab-amber)]/12"
                      : "hover:bg-[var(--lab-wash)]/80"
                  }
                >
                  <TableCell>
                    <input
                      value={row.version_label}
                      onChange={(e) =>
                        patchRow(row.localId, { version_label: e.target.value })
                      }
                      placeholder="v0.4"
                      className="h-9 w-full rounded-md border border-transparent bg-transparent px-2 text-sm outline-none focus:border-[var(--lab-teal)] focus:bg-white"
                    />
                  </TableCell>
                  {metrics.map((metric) => (
                    <TableCell key={metric.key}>
                      <input
                        type="number"
                        step="any"
                        value={row.values[metric.key] ?? ""}
                        onChange={(e) =>
                          patchValue(row.localId, metric.key, e.target.value)
                        }
                        placeholder="—"
                        className="h-9 w-full rounded-md border border-transparent bg-transparent px-2 text-sm tabular-nums outline-none focus:border-[var(--lab-teal)] focus:bg-white"
                      />
                    </TableCell>
                  ))}
                  <TableCell>
                    <input
                      value={row.notes}
                      onChange={(e) =>
                        patchRow(row.localId, { notes: e.target.value })
                      }
                      placeholder="What changed?"
                      className="h-9 w-full rounded-md border border-transparent bg-transparent px-2 text-sm outline-none focus:border-[var(--lab-teal)] focus:bg-white"
                    />
                  </TableCell>
                  <TableCell className="text-xs text-[var(--lab-muted)]">
                    {row.recorded_at
                      ? new Date(row.recorded_at).toLocaleString()
                      : row.dirty
                        ? "Unsaved"
                        : "—"}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button
                        type="button"
                        size="sm"
                        disabled={!canSave || isSaving}
                        onClick={() => saveRow(row)}
                        className="bg-[var(--lab-teal)] text-white hover:bg-[var(--lab-teal)]/90 disabled:opacity-40"
                      >
                        {isSaving ? "Saving…" : row.runId ? "Save" : "Add"}
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        disabled={isSaving || (!row.runId && !row.dirty)}
                        onClick={() => removeRow(row)}
                      >
                        {row.runId ? "Delete" : "Clear"}
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </section>
  );
}
