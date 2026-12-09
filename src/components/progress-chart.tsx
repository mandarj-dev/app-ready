"use client";

import { useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { MetricDefinition, RunWithMetrics } from "@/lib/types";

const COLORS = ["#0d9488", "#d97706", "#e11d48", "#0284c7", "#65a30d"];

type ChartType = "line" | "bar" | "area";

export function ProgressChart({
  runs,
  metrics,
}: {
  runs: RunWithMetrics[];
  metrics: MetricDefinition[];
}) {
  const [chartType, setChartType] = useState<ChartType>("line");

  const data = useMemo(
    () =>
      runs.map((run) => {
        const point: Record<string, string | number> = {
          version: run.version_label,
        };
        for (const metric of metrics) {
          if (run.metrics[metric.key] != null) {
            point[metric.key] = run.metrics[metric.key];
          }
        }
        return point;
      }),
    [runs, metrics],
  );

  if (runs.length === 0) {
    return (
      <div className="flex h-72 items-center justify-center rounded-2xl border border-dashed border-[var(--lab-ink)]/20 bg-white/50">
        <p className="max-w-sm text-center text-[var(--lab-muted)]">
          No runs yet — log your first result and the chart lights up.
        </p>
      </div>
    );
  }

  const common = (
    <>
      <CartesianGrid strokeDasharray="3 3" stroke="#cbd5e1" />
      <XAxis dataKey="version" tick={{ fill: "#475569", fontSize: 12 }} />
      <YAxis tick={{ fill: "#475569", fontSize: 12 }} />
      <Tooltip />
      <Legend />
    </>
  );

  return (
    <div className="rounded-2xl border border-[var(--lab-ink)]/10 bg-white/80 p-4 shadow-[0_18px_40px_-28px_rgba(15,23,42,0.45)]">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl text-[var(--lab-ink)]">
            Progress graph
          </h2>
          <p className="text-sm text-[var(--lab-muted)]">
            Flip chart types without losing your run history.
          </p>
        </div>
        <label className="flex items-center gap-2 text-sm text-[var(--lab-muted)]">
          Chart type
          <select
            value={chartType}
            onChange={(e) => setChartType(e.target.value as ChartType)}
            className="h-10 rounded-lg border border-input bg-white px-3 text-[var(--lab-ink)]"
          >
            <option value="line">Line</option>
            <option value="bar">Bar</option>
            <option value="area">Area</option>
          </select>
        </label>
      </div>
      <div className="h-80 w-full">
        <ResponsiveContainer width="100%" height="100%">
          {chartType === "bar" ? (
            <BarChart data={data}>
              {common}
              {metrics.map((metric, i) => (
                <Bar
                  key={metric.key}
                  dataKey={metric.key}
                  name={`${metric.label}${metric.unit ? ` (${metric.unit})` : ""}`}
                  fill={COLORS[i % COLORS.length]}
                  radius={[6, 6, 0, 0]}
                />
              ))}
            </BarChart>
          ) : chartType === "area" ? (
            <AreaChart data={data}>
              {common}
              {metrics.map((metric, i) => (
                <Area
                  key={metric.key}
                  type="monotone"
                  dataKey={metric.key}
                  name={`${metric.label}${metric.unit ? ` (${metric.unit})` : ""}`}
                  stroke={COLORS[i % COLORS.length]}
                  fill={COLORS[i % COLORS.length]}
                  fillOpacity={0.18}
                  strokeWidth={2.5}
                />
              ))}
            </AreaChart>
          ) : (
            <LineChart data={data}>
              {common}
              {metrics.map((metric, i) => (
                <Line
                  key={metric.key}
                  type="monotone"
                  dataKey={metric.key}
                  name={`${metric.label}${metric.unit ? ` (${metric.unit})` : ""}`}
                  stroke={COLORS[i % COLORS.length]}
                  strokeWidth={3}
                  dot={{ r: 4 }}
                  activeDot={{ r: 6 }}
                />
              ))}
            </LineChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  );
}
