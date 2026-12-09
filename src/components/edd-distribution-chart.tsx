"use client";

import { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import type { EChartsOption } from "echarts";
import type { RunWithMetrics } from "@/lib/types";
import {
  EDD_BIN_KEYS,
  EDD_BIN_LABELS,
  eddDistributionFromRun,
  eddSeriesValues,
  formatEddPct,
  previousRun,
} from "@/lib/edd-distribution";

const ReactECharts = dynamic(() => import("echarts-for-react"), { ssr: false });

const TEAL = "#2dd4bf";
const GREY = "#94a3b8";
const MATCH_BAND = "rgba(56, 189, 248, 0.14)";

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

/** Locale-independent date label so SSR/client markup stay identical. */
function formatStableDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso.slice(0, 10);
  return `${date.getUTCDate()} ${MONTHS[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
}

export function EddDistributionChart({ runs }: { runs: RunWithMetrics[] }) {
  const newestFirst = useMemo(
    () =>
      [...runs].sort(
        (a, b) =>
          new Date(b.recorded_at).getTime() - new Date(a.recorded_at).getTime(),
      ),
    [runs],
  );

  const latestId = newestFirst[0]?.id ?? "";
  const [selectedId, setSelectedId] = useState(latestId);

  useEffect(() => {
    if (!newestFirst.some((run) => run.id === selectedId)) {
      setSelectedId(newestFirst[0]?.id ?? "");
    }
  }, [newestFirst, selectedId]);

  const selected = newestFirst.find((run) => run.id === selectedId) ?? null;
  const previous = selected ? previousRun(newestFirst, selected.id) : null;

  const selectedDist = eddDistributionFromRun(selected);
  const previousDist = eddDistributionFromRun(previous);

  const option = useMemo<EChartsOption>(() => {
    const categories = EDD_BIN_KEYS.map((key) => EDD_BIN_LABELS[key]);
    const selectedValues = eddSeriesValues(selectedDist);
    const previousValues = previous ? eddSeriesValues(previousDist) : null;

    const selectedName = selected
      ? `${selected.version_label} (selected)`
      : "Selected";
    const previousName = previous
      ? `${previous.version_label} (previous)`
      : "Previous";

    const series: EChartsOption["series"] = [
      {
        name: "Exact match band",
        type: "bar",
        data: [0, 0, 100, 0, 0],
        barWidth: "70%",
        barGap: "-100%",
        itemStyle: { color: MATCH_BAND, borderRadius: 8 },
        silent: true,
        z: 1,
        tooltip: { show: false },
        legendHoverLink: false,
      },
    ];

    if (previousValues) {
      series.push({
        name: previousName,
        type: "line",
        data: previousValues,
        smooth: false,
        symbol: "circle",
        symbolSize: 8,
        lineStyle: { color: GREY, width: 1.5, type: [6, 5], opacity: 0.7 },
        itemStyle: { color: GREY, borderColor: "#1e293b", borderWidth: 1.5, opacity: 0.75 },
        label: {
          show: true,
          position: "bottom",
          distance: 10,
          color: GREY,
          fontSize: 10,
          fontWeight: 500,
          opacity: 0.75,
          formatter: (params) => {
            const value = Array.isArray(params.value)
              ? params.value[1]
              : params.value;
            return typeof value === "number" ? formatEddPct(value) : "";
          },
        },
        z: 2,
      });
    }

    series.push({
      name: selectedName,
      type: "line",
      data: selectedValues,
      smooth: false,
      symbol: "circle",
      symbolSize: 9,
      lineStyle: { color: TEAL, width: 2.75 },
      itemStyle: { color: TEAL, borderColor: "#0f172a", borderWidth: 2 },
      label: {
        show: true,
        position: "top",
        distance: 10,
        color: TEAL,
        fontSize: 11,
        fontWeight: 600,
        formatter: (params) => {
          const value = Array.isArray(params.value)
            ? params.value[1]
            : params.value;
          return typeof value === "number" ? formatEddPct(value) : "";
        },
      },
      z: 3,
    });

    return {
      backgroundColor: "transparent",
      textStyle: { color: "#8b93a7", fontFamily: "inherit" },
      legend: {
        data: previousValues ? [previousName, selectedName] : [selectedName],
        top: 0,
        right: 0,
        icon: "roundRect",
        itemWidth: 18,
        itemHeight: 3,
        textStyle: { color: "#8b93a7", fontSize: 12 },
      },
      grid: {
        left: 52,
        right: 20,
        top: 44,
        bottom: 56,
      },
      animationDuration: 700,
      animationEasing: "cubicOut",
      tooltip: {
        trigger: "axis",
        axisPointer: {
          type: "line",
          lineStyle: { color: "rgba(45, 212, 191, 0.45)", width: 1 },
        },
        backgroundColor: "rgba(15, 18, 24, 0.94)",
        borderColor: "#343b4d",
        textStyle: { color: "#e8eaef" },
        transitionDuration: 0.12,
        valueFormatter: (value) =>
          typeof value === "number" ? formatEddPct(value) : String(value ?? "—"),
      },
      xAxis: {
        type: "category",
        data: categories,
        boundaryGap: true,
        axisTick: { show: false },
        axisLine: { lineStyle: { color: "#343b4d" } },
        axisLabel: {
          color: "#b8c0d0",
          fontSize: 11,
          interval: 0,
          hideOverlap: false,
          lineHeight: 14,
        },
        name: "First OFD date relative to estimated delivery date",
        nameLocation: "middle",
        nameGap: 38,
        nameTextStyle: { color: "#b8c0d0", fontSize: 11 },
      },
      yAxis: {
        type: "value",
        min: 0,
        max: 100,
        interval: 20,
        axisLabel: {
          color: "#b8c0d0",
          formatter: (value: number) => `${value}%`,
        },
        splitLine: { lineStyle: { color: "#262b38" } },
        axisLine: { show: false },
        name: "Share of shipments",
        nameLocation: "middle",
        nameGap: 38,
        nameTextStyle: { color: "#b8c0d0", fontSize: 11 },
      },
      series,
    };
  }, [selected, previous, selectedDist, previousDist]);

  if (runs.length === 0) {
    return (
      <section className="lab-panel p-6">
        <h2 className="font-display text-lg font-semibold tracking-tight">
          EDD error distribution
        </h2>
        <p className="mt-3 rounded-[13px] border border-dashed border-[var(--lab-line)] px-4 py-10 text-center text-sm text-[var(--lab-muted)]">
          Log a version to see early / match / late bins for that release.
        </p>
      </section>
    );
  }

  const volume = selected?.metrics.shipment_volume;
  const recordedLabel = selected?.recorded_at
    ? formatStableDate(selected.recorded_at)
    : null;
  const subtitleParts = [
    selected?.version_label ? `Selected ${selected.version_label}` : null,
    previous?.version_label
      ? `vs ${previous.version_label}`
      : "no previous version",
    volume != null ? `${Math.round(volume).toLocaleString("en-US")} shipments` : null,
    recordedLabel,
  ].filter(Boolean);

  return (
    <section className="lab-panel lab-panel--interactive p-5 sm:p-6">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0 max-w-2xl">
          <h2 className="font-display text-lg font-semibold tracking-tight">
            {selected?.version_label
              ? `${selected.version_label} · EDD error distribution`
              : "EDD error distribution"}
          </h2>
          <p className="mt-1.5 text-sm text-[var(--lab-muted)]">
            {subtitleParts.join(" · ")}
          </p>
          <p className="mt-1 text-xs text-[var(--lab-muted)]">
            Teal is the selected version; dashed grey is the previous one when
            available. Exact match is highlighted.
          </p>
        </div>
        <label className="flex items-center gap-3 text-sm text-[var(--lab-muted)]">
          Version
          <select
            value={selectedId}
            onChange={(event) => setSelectedId(event.target.value)}
            className="lab-input h-10 min-w-[9rem] cursor-pointer rounded-lg border border-[var(--lab-line)] bg-[var(--lab-panel)] px-3 text-[var(--lab-ink)]"
          >
            {newestFirst.map((run) => (
              <option key={run.id} value={run.id}>
                {run.version_label}
                {run.id === latestId ? " (latest)" : ""}
              </option>
            ))}
          </select>
        </label>
      </div>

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
