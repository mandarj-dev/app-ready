"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  type ColumnDef,
  type SortingState,
  useReactTable,
} from "@tanstack/react-table";
import { toast } from "sonner";
import { deleteRunAction } from "@/lib/actions";
import type { MetricDefinition, RunWithMetrics } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { RunDrawerForm } from "@/components/run-drawer-form";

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
  const [sorting, setSorting] = useState<SortingState>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState<RunWithMetrics | null>(null);
  const [pending, startTransition] = useTransition();

  const columns = useMemo<ColumnDef<RunWithMetrics>[]>(() => {
    const metricCols: ColumnDef<RunWithMetrics>[] = metrics.map((metric) => ({
      id: metric.key,
      accessorFn: (row) => row.metrics[metric.key],
      header: () => (
        <span>
          {metric.label}
          {metric.unit ? (
            <span className="ml-1 font-normal text-[var(--lab-muted)]">
              ({metric.unit})
            </span>
          ) : null}
        </span>
      ),
      cell: ({ getValue }) => {
        const value = getValue<number | undefined>();
        return (
          <span className="tabular-nums">
            {value == null ? "—" : value}
          </span>
        );
      },
    }));

    return [
      {
        accessorKey: "version_label",
        header: "Version",
        cell: ({ getValue }) => (
          <span className="font-medium">{String(getValue() ?? "")}</span>
        ),
      },
      ...metricCols,
      {
        accessorKey: "notes",
        header: "Notes",
        cell: ({ getValue }) => (
          <span className="max-w-[14rem] truncate text-[var(--lab-muted)]">
            {String(getValue() || "—")}
          </span>
        ),
      },
      {
        accessorKey: "recorded_at",
        header: "Logged",
        cell: ({ getValue }) => {
          const raw = String(getValue() ?? "");
          if (!raw) return "—";
          return (
            <span className="whitespace-nowrap text-xs text-[var(--lab-muted)]">
              {new Date(raw).toLocaleString(undefined, {
                month: "short",
                day: "numeric",
                hour: "numeric",
                minute: "2-digit",
              })}
            </span>
          );
        },
      },
      {
        id: "actions",
        header: () => <span className="block text-right">Actions</span>,
        cell: ({ row }) => (
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="h-9 cursor-pointer border-[var(--lab-line)] px-3"
              onClick={() => {
                setEditing(row.original);
                setDrawerOpen(true);
              }}
            >
              Edit
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="h-9 cursor-pointer border-rose-500/30 px-3 text-rose-300 hover:bg-rose-500/10 disabled:cursor-not-allowed"
              disabled={pending}
              onClick={() => {
                startTransition(async () => {
                  await deleteRunAction(modelId, row.original.id);
                  toast.message("Version removed.");
                  router.refresh();
                });
              }}
            >
              Delete
            </Button>
          </div>
        ),
      },
    ];
  }, [metrics, modelId, pending, router]);

  const table = useReactTable({
    data: runs,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  return (
    <>
      <section className="lab-panel">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--lab-line)] px-6 py-5">
          <div className="min-w-0 max-w-xl">
            <h2 className="font-display text-lg font-semibold tracking-tight">
              Version history
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[var(--lab-muted)]">
              Sort columns, edit in the right drawer, and keep shipment metrics in sync with charts.
            </p>
          </div>
          <Button
            type="button"
            className="h-10 shrink-0 cursor-pointer bg-[var(--lab-teal)] px-4 font-semibold text-[var(--primary-foreground)] hover:brightness-110"
            onClick={() => {
              setEditing(null);
              setDrawerOpen(true);
            }}
          >
            Add version
          </Button>
        </div>

        {runs.length === 0 ? (
          <div className="px-6 py-12 text-center text-[var(--lab-muted)]">
            No versions yet. Use <strong className="text-[var(--lab-ink)]">Add version</strong> to
            open the drawer and log your first shipment metrics.
          </div>
        ) : (
          <div className="overflow-x-auto p-2 sm:p-3">
            <table className="w-full min-w-[72rem] border-collapse text-sm">
              <thead>
                {table.getHeaderGroups().map((headerGroup) => (
                  <tr
                    key={headerGroup.id}
                    className="border-b border-[var(--lab-line)] text-left text-[11px] font-bold uppercase tracking-[0.05em] text-[var(--lab-muted)]"
                  >
                    {headerGroup.headers.map((header) => (
                      <th key={header.id} className="px-4 py-3.5">
                        {header.isPlaceholder ? null : (
                          <button
                            type="button"
                            className={
                              header.column.getCanSort()
                                ? "inline-flex cursor-pointer items-center gap-1 hover:text-[var(--lab-ink)]"
                                : "cursor-default"
                            }
                            onClick={header.column.getToggleSortingHandler()}
                          >
                            {flexRender(
                              header.column.columnDef.header,
                              header.getContext(),
                            )}
                            {{
                              asc: " ↑",
                              desc: " ↓",
                            }[header.column.getIsSorted() as string] ?? null}
                          </button>
                        )}
                      </th>
                    ))}
                  </tr>
                ))}
              </thead>
              <tbody>
                {table.getRowModel().rows.map((row) => (
                  <tr
                    key={row.id}
                    className="border-b border-[var(--lab-line)] transition hover:bg-[rgba(45,212,191,0.06)]"
                  >
                    {row.getVisibleCells().map((cell) => (
                      <td key={cell.id} className="px-4 py-3.5 align-middle">
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <RunDrawerForm
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        modelId={modelId}
        metrics={metrics}
        editing={editing}
        onImproved={onImproved}
      />
    </>
  );
}
