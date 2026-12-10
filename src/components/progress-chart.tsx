"use client";

import { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import type { EChartsOption } from "echarts";
import type { MetricDefinition, RunWithMetrics } from "@/lib/types";
import { formatMetricValue, metricHeading } from "@/lib/metric-display";
import {
  FILTER_COLORS,
  MetricFilterBar,
  colorForMetric,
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
  selectedKeys,
  onSelectedKeysChange,
  updating = false,
}: {
  runs: RunWithMetrics[];
  metrics: MetricDefinition[];
  selectedKeys: string[];
  onSelectedKeysChange?: (keys: string[]) => void;
  updating?: boolean;
}) {
  const [chartType, setChartType] = useState<ChartType>("line");
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);

  const activeMetrics = useMemo(
    () => metrics.filter((m) => selectedKeys.includes(m.key)),
    [metrics, selectedKeys],
  );

  const option = useMemo<EChartsOption>(() => {
    const versions = runs.map((r) => r.version_label);
    const textStyle = { color: "#b8c0d0" };
    const axisLine = { lineStyle: { color: "#343b4d" } };
    const splitLine = { lineStyle: { color: "#262b38" } };

    if (activeMetrics.length === 0) {
      return {
        backgroundColor: "transparent",
        title: {
          text: "Select metrics above to plot",
          left: "center",
          top: "middle",
          textStyle: { color: "#b8c0d0", fontSize: 14, fontWeight: 500 },
        },
      };
    }

    if (chartType === "radar") {
      const indicators = activeMetrics.map((m) => ({
        name: metricHeading(m),
        max:
          Math.max(
            1,
            ...runs.map((r) => r.metrics[m.key] ?? 0),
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
          const value = run.metrics[metric.key];
          if (value == null) return;
          data.push([xi, yi, value]);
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
          data: activeMetrics.map((m) => metricHeading(m)),
          splitArea: { show: true },
          axisLabel: textStyle,
        },
        visualMap: {
          min: 0,
          max: Math.max(1, ...data.map((d) => d[2]), 1),
          calculable: true,
          orient: "horizontal",
          left: "center",
          bottom: 0,
          textStyle,
          inRange: { color: ["#1a2230", "#2a4a52", "#5eead4"] },
        },
        series: [
          {
            type: "heatmap",
            data,
            label: { show: true, color: "#eef2f7", fontSize: 10 },
            emphasis: {
              itemStyle: { borderWidth: 1 },
            },
          },
        ],
      };
    }

    if (chartType === "scatter") {
      const xMetric = activeMetrics[0];
      const yMetric = activeMetrics[1] ?? activeMetrics[0];
      const xKey = xMetric?.key;
      const yKey = yMetric?.key;
      return {
        backgroundColor: "transparent",
        textStyle,
        tooltip: { trigger: "item" },
        grid: { left: 48, right: 24, top: 32, bottom: 40 },
        xAxis: {
          name: xMetric?.label ?? "",
          nameTextStyle: textStyle,
          axisLabel: textStyle,
          axisLine,
          splitLine,
        },
        yAxis: {
          name: yMetric?.label ?? "",
          nameTextStyle: textStyle,
          axisLabel: textStyle,
          axisLine,
          splitLine,
        },
        series: [
          {
            type: "scatter",
            symbolSize: 14,
            data: runs
              .filter(
                (run) =>
                  xKey &&
                  yKey &&
                  run.metrics[xKey] != null &&
                  run.metrics[yKey] != null,
              )
              .map((run, i) => ({
                value: [run.metrics[xKey!]!, run.metrics[yKey!]!],
                name: run.version_label,
                itemStyle: {
                  color: colorForMetric(
                    metrics,
                    activeMetrics[i % activeMetrics.length]?.key ?? xKey!,
                  ),
                },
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

    const units = Array.from(
      new Set(activeMetrics.map((m) => m.unit || "value")),
    );
    const useDualAxis = units.length === 2;
    const leftUnit = units[0];
    const rightUnit = units[1];

    const highlighting = Boolean(hoveredKey);
    const series = activeMetrics.map((metric, i) => {
      const color = colorForMetric(metrics, metric.key);
      const seriesName = metric.unit
        ? `${metricHeading(metric)} (${metric.unit})`
        : metricHeading(metric);
      const yAxisIndex =
        useDualAxis && (metric.unit || "value") === rightUnit ? 1 : 0;
      const isBar =
        chartType === "bar" || (chartType === "composed" && i % 2 === 1);
      const isArea =
        chartType === "area" || (chartType === "composed" && i % 2 === 0);
      const points = runs.map((r) =>
        r.metrics[metric.key] == null ? null : r.metrics[metric.key],
      );
      const focused = !highlighting || hoveredKey === metric.key;
      const dimmed = highlighting && hoveredKey !== metric.key;

      if (isBar) {
        return {
          name: seriesName,
          type: "bar" as const,
          data: points,
          itemStyle: {
            color,
            borderRadius: [3, 3, 0, 0],
            opacity: dimmed ? 0.25 : 1,
          },
          yAxisIndex,
          animationDuration: 700,
          animationEasing: "cubicOut" as const,
          barMaxWidth: 26,
          z: focused ? 3 : 1,
        };
      }

      return {
        name: seriesName,
        type: "line" as const,
        data: points,
        itemStyle: { color, opacity: dimmed ? 0.25 : 1 },
        lineStyle: {
          width: focused && highlighting ? 3 : 2,
          color,
          opacity: dimmed ? 0.25 : 1,
        },
        symbol: "circle",
        symbolSize: focused && highlighting ? 8 : 6,
        showSymbol: true,
        connectNulls: false,
        smooth: 0.2,
        yAxisIndex,
        animationDuration: 700,
        animationEasing: "cubicOut" as const,
        z: focused ? 3 : 1,
        emphasis: {
          focus: "series" as const,
          lineStyle: { width: 2.75 },
        },
        ...(isArea
          ? {
              areaStyle: {
                opacity: dimmed ? 0.03 : 0.08,
                color,
              },
            }
          : { areaStyle: undefined }),
      };
    });

    return {
      backgroundColor: "transparent",
      textStyle,
      animationDuration: 700,
      animationEasing: "cubicOut",
      tooltip: {
        trigger: "axis",
        axisPointer: {
          type: "cross",
          snap: true,
          lineStyle: {
            color: "rgba(45, 212, 191, 0.45)",
            width: 1,
            type: "solid",
          },
          crossStyle: {
            color: "rgba(45, 212, 191, 0.35)",
            width: 1,
          },
          label: { backgroundColor: "#1b2130" },
        },
        backgroundColor: "rgba(18,21,28,0.95)",
        borderColor: "#343b4d",
        textStyle: { color: "#eef2f7" },
        transitionDuration: 0.12,
        valueFormatter: (value: unknown) => {
          if (value == null || value === "") return "—";
          return String(value);
        },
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
        axisPointer: { show: true },
      },
      yAxis: useDualAxis
        ? [
            {
              type: "value",
              name: leftUnit === "%" ? "%" : leftUnit === "value" ? "" : leftUnit,
              nameTextStyle: textStyle,
              axisLabel: {
                ...textStyle,
                formatter: (v: number) =>
                  leftUnit === "%" ? `${v}%` : formatMetricValue(v),
              },
              axisLine,
              splitLine,
              scale: true,
            },
            {
              type: "value",
              name:
                rightUnit === "%" ? "%" : rightUnit === "value" ? "" : rightUnit,
              nameTextStyle: textStyle,
              axisLabel: {
                ...textStyle,
                formatter: (v: number) =>
                  rightUnit === "%" ? `${v}%` : formatMetricValue(v),
              },
              axisLine,
              splitLine: { show: false },
              scale: true,
            },
          ]
        : {
            type: "value",
            axisLabel: {
              ...textStyle,
              formatter: (v: number) =>
                activeMetrics.every((m) => m.unit === "%")
                  ? `${v}%`
                  : formatMetricValue(v),
            },
            axisLine,
            splitLine,
            scale: true,
          },
      series,
    };
  }, [runs, activeMetrics, chartType, metrics, hoveredKey]);

  if (runs.length === 0) {
    return (
      <div className="flex h-80 items-center justify-center rounded-[13px] border border-dashed border-[var(--lab-line)] bg-[var(--lab-panel)] px-6">
        <p className="max-w-sm text-center text-[var(--lab-muted)]">
          No versions yet — open the drawer to log shipment metrics and the
          chart lights up.
        </p>
      </div>
    );
  }

  return (
    <section
      className={`lab-panel lab-panel--interactive p-5 sm:p-6 transition-opacity duration-150 ${
        updating ? "opacity-80" : "opacity-100"
      }`}
      aria-busy={updating || undefined}
    >
      <div className="mb-4 flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <h2 className="font-display text-lg font-semibold tracking-tight">
            Progress board
          </h2>
          <p className="mt-1.5 text-sm text-[color-mix(in_srgb,var(--lab-ink)_72%,transparent)]">
            Defaults to rates that already have values. Hover a chip to highlight
            its line — gaps stay open where a version has no value.
          </p>
        </div>
        <label className="flex items-center gap-3 text-sm text-[color-mix(in_srgb,var(--lab-ink)_72%,transparent)]">
          Chart type
          <select
            value={chartType}
            onChange={(e) => setChartType(e.target.value as ChartType)}
            className="lab-input h-10 min-w-[8.5rem] cursor-pointer rounded-lg border border-[var(--lab-line)] bg-[var(--lab-panel)] px-3 text-[var(--lab-ink)]"
          >
            {CHART_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {onSelectedKeysChange ? (
        <div className="mb-4 border-b border-[var(--lab-line)] pb-4">
          <MetricFilterBar
            metrics={metrics}
            runs={runs}
            selectedKeys={selectedKeys}
            onChange={onSelectedKeysChange}
            onHoverKeyChange={setHoveredKey}
            label="Active metrics"
            compact
          />
        </div>
      ) : null}

      <div className="h-[26rem] w-full rounded-[13px] border border-[var(--lab-line)] bg-[var(--lab-panel-2)] p-3 sm:p-4">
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
