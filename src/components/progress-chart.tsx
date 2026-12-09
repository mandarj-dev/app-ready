"use client";

import { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import type { EChartsOption } from "echarts";
import type { MetricDefinition, RunWithMetrics } from "@/lib/types";
import {
  FILTER_COLORS,
  MetricFilterBar,
  colorForMetric,
  defaultMetricKeys,
} from "@/components/metric-filter-bar";

const ReactECharts = dynamic(() => import("echarts-for-react"), { ssr: false });

type ChartType =
  | "line"
  | "area"
  | "bar"
  | "composed"
  | "radar"
  | "scatter"
  | "heatmap";

const CHART_OPTIONS: { value: ChartType; label: string }[] = [
  { value: "line", label: "Multi-line" },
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
    defaultMetricKeys(metrics),
  );

  useEffect(() => {
    const valid = new Set(metrics.map((m) => m.key));
    setSelectedKeys((current) => {
      const kept = current.filter((k) => valid.has(k));
      if (kept.length > 0) return kept;
      return defaultMetricKeys(metrics);
    });
  }, [metrics]);

  const activeMetrics = useMemo(
    () => metrics.filter((m) => selectedKeys.includes(m.key)),
    [metrics, selectedKeys],
  );

  const option = useMemo<EChartsOption>(() => {
    const versions = runs.map((r) => r.version_label);
    const textStyle = { color: "#8b93a7" };
    const axisLine = { lineStyle: { color: "#343b4d" } };
    const splitLine = { lineStyle: { color: "#262b38" } };

    if (activeMetrics.length === 0) {
      return {
        backgroundColor: "transparent",
        title: {
          text: "Select metrics to plot",
          left: "center",
          top: "middle",
          textStyle: { color: "#8b93a7", fontSize: 14, fontWeight: 500 },
        },
      };
    }

    if (chartType === "radar") {
      const latest = runs[runs.length - 1];
      const indicators = activeMetrics.map((m) => ({
        name: m.label,
        max:
          Math.max(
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
              itemStyle: { color: FILTER_COLORS[i % FILTER_COLORS.length] },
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
        xAxis: {
          type: "category",
          data: versions,
          splitArea: { show: true },
          axisLabel: textStyle,
        },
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
            emphasis: {
              itemStyle: { shadowBlur: 8, shadowColor: "rgba(0,0,0,0.4)" },
            },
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
              itemStyle: { color: FILTER_COLORS[i % FILTER_COLORS.length] },
            })),
            label: {
              show: true,
              formatter: "{b}",
              color: "#8b93a7",
              position: "top",
            },
          },
        ],
      };
    }

    // Multi-series cartesian charts (line / area / bar / composed)
    const units = Array.from(
      new Set(activeMetrics.map((m) => m.unit || "value")),
    );
    const useDualAxis = units.length === 2;
    const leftUnit = units[0];
    const rightUnit = units[1];

    const series = activeMetrics.map((metric, i) => {
      const color = colorForMetric(metrics, metric.key);
      const seriesName = `${metric.label}${metric.unit ? ` (${metric.unit})` : ""}`;
      const yAxisIndex =
        useDualAxis && (metric.unit || "value") === rightUnit ? 1 : 0;
      const isBar =
        chartType === "bar" || (chartType === "composed" && i % 2 === 1);
      const isArea =
        chartType === "area" || (chartType === "composed" && i % 2 === 0);

      if (isBar) {
        return {
          name: seriesName,
          type: "bar" as const,
          data: runs.map((r) => r.metrics[metric.key] ?? null),
          itemStyle: { color, borderRadius: [4, 4, 0, 0] },
          yAxisIndex,
          animationDuration: 700,
          barMaxWidth: 28,
        };
      }

      return {
        name: seriesName,
        type: "line" as const,
        data: runs.map((r) => r.metrics[metric.key] ?? null),
        itemStyle: { color },
        lineStyle: { width: 2.5, color },
        symbol: "circle",
        symbolSize: 8,
        showSymbol: true,
        smooth: 0.35,
        yAxisIndex,
        animationDuration: 700,
        emphasis: { focus: "series" as const },
        ...(isArea
          ? { areaStyle: { opacity: 0.14, color } }
          : { areaStyle: undefined }),
      };
    });

    return {
      backgroundColor: "transparent",
      textStyle,
      tooltip: {
        trigger: "axis",
        backgroundColor: "rgba(18,21,28,0.95)",
        borderColor: "#343b4d",
        textStyle: { color: "#eef2f7" },
      },
      legend: {
        textStyle,
        top: 0,
        type: "scroll",
        pageIconColor: "#2dd4bf",
        pageTextStyle: textStyle,
      },
      grid: {
        left: 52,
        right: useDualAxis ? 52 : 24,
        top: 56,
        bottom: 36,
      },
      xAxis: {
        type: "category",
        data: versions,
        axisLabel: textStyle,
        axisLine,
        boundaryGap: chartType === "bar",
      },
      yAxis: useDualAxis
        ? [
            {
              type: "value",
              name: leftUnit === "%" ? "%" : leftUnit,
              nameTextStyle: textStyle,
              axisLabel: textStyle,
              axisLine,
              splitLine,
            },
            {
              type: "value",
              name: rightUnit === "%" ? "%" : rightUnit,
              nameTextStyle: textStyle,
              axisLabel: textStyle,
              axisLine,
              splitLine: { show: false },
            },
          ]
        : {
            type: "value",
            axisLabel: textStyle,
            axisLine,
            splitLine,
          },
      series,
    };
  }, [runs, activeMetrics, chartType, metrics]);

  if (runs.length === 0) {
    return (
      <div className="flex h-80 items-center justify-center rounded-2xl border border-dashed border-[var(--lab-line)] bg-[var(--lab-panel)] px-6">
        <p className="max-w-sm text-center text-[var(--lab-muted)]">
          No versions yet — open the drawer to log shipment metrics and the
          chart lights up.
        </p>
      </div>
    );
  }

  return (
    <section className="lab-panel p-6">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <h2 className="font-display text-lg font-semibold tracking-tight">
            Progress board
          </h2>
          <p className="mt-1.5 text-sm text-[var(--lab-muted)]">
            Multi-line by default — filter metrics to compare series side by
            side.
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

      <div className="mb-5">
        <MetricFilterBar
          metrics={metrics}
          selectedKeys={selectedKeys}
          onChange={setSelectedKeys}
          label="Chart metrics"
        />
      </div>

      <div className="h-[26rem] w-full rounded-xl border border-[var(--lab-line)] bg-[var(--lab-panel-2)] p-3 sm:p-4">
        <ReactECharts
          option={option}
          style={{ height: "100%", width: "100%" }}
          opts={{ renderer: "canvas" }}
          notMerge
        />
      </div>
    </section>
  );
}
