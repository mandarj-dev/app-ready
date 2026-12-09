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

const COLORS = ["#2dd4bf", "#fbbf24", "#fb7185", "#60a5fa", "#34d399"];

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
      <div className="flex h-72 items-center justify-center rounded-2xl border border-dashed border-[var(--lab-line)] bg-[var(--lab-panel)]">
        <p className="max-w-sm text-center text-[var(--lab-muted)]">
          No runs yet — log your first result and the chart lights up.
        </p>
      </div>
    );
  }

  const common = (
    <>
      <CartesianGrid strokeDasharray="3 3" stroke="#262b38" />
      <XAxis dataKey="version" tick={{ fill: "#8b93a7", fontSize: 12 }} />
      <YAxis tick={{ fill: "#8b93a7", fontSize: 12 }} />
      <Tooltip
        contentStyle={{
          background: "#12151c",
          border: "1px solid #343b4d",
          borderRadius: 10,
          color: "#eef2f7",
        }}
      />
      <Legend wrapperStyle={{ color: "#8b93a7" }} />
    </>
  );

  return (
    <div className="lab-panel p-4">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-[17px] font-semibold tracking-tight">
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
            className="lab-input h-10 rounded-lg border border-[var(--lab-line)] bg-[#0d1016] px-3 text-[var(--lab-ink)]"
          >
            <option value="line">Line</option>
            <option value="bar">Bar</option>
            <option value="area">Area</option>
          </select>
        </label>
      </div>
      <div className="h-80 w-full rounded-xl border border-[var(--lab-line)] bg-[var(--lab-panel-2)] p-2">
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
