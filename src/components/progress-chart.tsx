"use client";

import { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import type { EChartsOption } from "echarts";
import type { MetricDefinition, RunWithMetrics } from "@/lib/types";

const ReactECharts = dynamic(() => import("echarts-for-react"), { ssr: false });

const COLORS = ["#2dd4bf", "#fbbf24", "#fb7185", "#60a5fa", "#34d399", "#a78bfa", "#f472b6"];

type ChartType =
  | "line"
  | "area"
  | "bar"
  | "composed"
  | "radar"
  | "scatter"
  | "heatmap";

const CHART_OPTIONS: { value: ChartType; label: string }[] = [
  { value: "line", label: "Line" },
  { value: "area", label: "Area" },
  { value: "bar", label: "Bar" },
  { value: "composed", label: "Composed" },
  { value: "radar", label: "Radar" },
  { value: "scatter", label: "Scatter" },
  { value: "heatmap", label: "Heatmap" },
];

export function ProgressChart({
  runs,
  metrics,
}: {
  runs: RunWithMetrics[];
  metrics: MetricDefinition[];
}) {
  const [chartType, setChartType] = useState<ChartType>("line");
  const [selectedKeys, setSelectedKeys] = useState<string[]>(() =>
    metrics.slice(0, 4).map((m) => m.key),
  );

  const activeMetrics = useMemo(
    () => metrics.filter((m) => selectedKeys.includes(m.key)),
    [metrics, selectedKeys],
  );

  const option = useMemo<EChartsOption>(() => {
    const versions = runs.map((r) => r.version_label);
    const textStyle = { color: "#8b93a7" };
    const axisLine = { lineStyle: { color: "#343b4d" } };
    const splitLine = { lineStyle: { color: "#262b38" } };

    if (chartType === "radar") {
      const latest = runs[runs.length - 1];
      const indicators = activeMetrics.map((m) => ({
        name: m.label,
        max: Math.max(
          1,
          ...runs.map((r) => r.metrics[m.key] ?? 0),
          latest?.metrics[m.key] ?? 0,
        ) * 1.15,
      }));
      return {
        backgroundColor: "transparent",
        textStyle,
        tooltip: {},
        legend: { data: versions, textStyle, bottom: 0 },
        radar: { indicator: indicators, splitLine, axisName: textStyle },
        series: [
          {
            type: "radar",
            data: runs.map((run, i) => ({
              name: run.version_label,
              value: activeMetrics.map((m) => run.metrics[m.key] ?? 0),
              itemStyle: { color: COLORS[i % COLORS.length] },
            })),
          },
        ],
      };
    }

    if (chartType === "heatmap") {
      const data: [number, number, number][] = [];
      runs.forEach((run, xi) => {
        activeMetrics.forEach((metric, yi) => {
          data.push([xi, yi, run.metrics[metric.key] ?? 0]);
        });
      });
      return {
        backgroundColor: "transparent",
        textStyle,
        tooltip: { position: "top" },
        grid: { top: 40, bottom: 60, left: 120, right: 40 },
        xAxis: { type: "category", data: versions, splitArea: { show: true }, axisLabel: textStyle },
        yAxis: {
          type: "category",
          data: activeMetrics.map((m) => m.label),
          splitArea: { show: true },
          axisLabel: textStyle,
        },
        visualMap: {
          min: 0,
          max: Math.max(1, ...data.map((d) => d[2])),
          calculable: true,
          orient: "horizontal",
          left: "center",
          bottom: 0,
          textStyle,
          inRange: { color: ["#0d1016", "#134e4a", "#2dd4bf"] },
        },
        series: [
          {
            type: "heatmap",
            data,
            label: { show: true, color: "#eef2f7", fontSize: 10 },
            emphasis: { itemStyle: { shadowBlur: 8, shadowColor: "rgba(0,0,0,0.4)" } },
          },
        ],
      };
    }

    if (chartType === "scatter") {
      const xKey = activeMetrics[0]?.key;
      const yKey = activeMetrics[1]?.key ?? activeMetrics[0]?.key;
      return {
        backgroundColor: "transparent",
        textStyle,
        tooltip: { trigger: "item" },
        legend: { data: [versions.join(" / ")], show: false },
        grid: { left: 48, right: 24, top: 32, bottom: 40 },
        xAxis: {
          name: activeMetrics[0]?.label ?? "",
          nameTextStyle: textStyle,
          axisLabel: textStyle,
          axisLine,
          splitLine,
        },
        yAxis: {
          name: activeMetrics[1]?.label ?? activeMetrics[0]?.label ?? "",
          nameTextStyle: textStyle,
          axisLabel: textStyle,
          axisLine,
          splitLine,
        },
        series: [
          {
            type: "scatter",
            symbolSize: 14,
            data: runs.map((run, i) => ({
              value: [run.metrics[xKey] ?? 0, run.metrics[yKey] ?? 0],
              name: run.version_label,
              itemStyle: { color: COLORS[i % COLORS.length] },
            })),
            label: { show: true, formatter: "{b}", color: "#8b93a7", position: "top" },
          },
        ],
      };
    }

    const series = activeMetrics.map((metric, i) => {
      const base = {
        name: `${metric.label}${metric.unit ? ` (${metric.unit})` : ""}`,
        type: chartType === "bar" || (chartType === "composed" && i % 2 === 1) ? "bar" : "line",
        data: runs.map((r) => r.metrics[metric.key] ?? null),
        itemStyle: { color: COLORS[i % COLORS.length] },
        animationDuration: 700,
      } as const;
      if (chartType === "area" || (chartType === "composed" && i % 2 === 0)) {
        return { ...base, type: "line" as const, areaStyle: { opacity: 0.18 } };
      }
      return base;
    });

    return {
      backgroundColor: "transparent",
      textStyle,
      tooltip: { trigger: "axis" },
      legend: { textStyle, top: 0 },
      grid: { left: 48, right: 24, top: 48, bottom: 36 },
      xAxis: {
        type: "category",
        data: versions,
        axisLabel: textStyle,
        axisLine,
      },
      yAxis: {
        type: "value",
        axisLabel: textStyle,
        axisLine,
        splitLine,
      },
      series,
    };
  }, [runs, activeMetrics, chartType]);

  if (runs.length === 0) {
    return (
      <div className="flex h-80 items-center justify-center rounded-2xl border border-dashed border-[var(--lab-line)] bg-[var(--lab-panel)] px-6">
        <p className="max-w-sm text-center text-[var(--lab-muted)]">
          No versions yet — open the drawer to log shipment metrics and the chart lights up.
        </p>
      </div>
    );
  }

  function toggleKey(key: string) {
    setSelectedKeys((current) => {
      if (current.includes(key)) {
        if (current.length === 1) return current;
        return current.filter((k) => k !== key);
      }
      return [...current, key];
    });
  }

  return (
    <section className="lab-panel p-6">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <h2 className="font-display text-lg font-semibold tracking-tight">
            Progress board
          </h2>
          <p className="mt-1.5 text-sm text-[var(--lab-muted)]">
            Switch chart types and toggle metrics. Powered by Apache ECharts.
          </p>
        </div>
        <label className="flex items-center gap-3 text-sm text-[var(--lab-muted)]">
          Chart type
          <select
            value={chartType}
            onChange={(e) => setChartType(e.target.value as ChartType)}
            className="lab-input h-10 min-w-[8.5rem] cursor-pointer rounded-lg border border-[var(--lab-line)] bg-[#0d1016] px-3 text-[var(--lab-ink)]"
          >
            {CHART_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        {metrics.map((metric) => {
          const on = selectedKeys.includes(metric.key);
          return (
            <button
              key={metric.key}
              type="button"
              onClick={() => toggleKey(metric.key)}
              className={
                on
                  ? "rounded-lg border border-[rgba(45,212,191,0.45)] bg-[rgba(45,212,191,0.12)] px-3 py-1.5 text-xs font-semibold text-[var(--lab-teal)]"
                  : "rounded-lg border border-[var(--lab-line)] bg-[var(--lab-panel-2)] px-3 py-1.5 text-xs font-semibold text-[var(--lab-muted)] hover:text-[var(--lab-ink)]"
              }
            >
              {metric.label}
            </button>
          );
        })}
      </div>

      <div className="h-[26rem] w-full rounded-xl border border-[var(--lab-line)] bg-[var(--lab-panel-2)] p-3 sm:p-4">
        <ReactECharts option={option} style={{ height: "100%", width: "100%" }} opts={{ renderer: "canvas" }} />
      </div>
    </section>
  );
}
