"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { CreateModelForm } from "@/components/create-model-form";
import { HeroAreaChart } from "@/components/hero-area-chart";
import { MiniSparkline } from "@/components/mini-sparkline";
import { TransitionLink } from "@/components/transition-link";
import { useCountUp } from "@/hooks/use-count-up";
import { usePointerSpotlight } from "@/hooks/use-pointer-spotlight";
import { deltaTextClass } from "@/lib/metric-display";
import { ACCENTS, type ModelCard } from "@/lib/types";

const EASE = [0.2, 0.7, 0.2, 1] as const;

export type DeskModel = ModelCard & { lastRunAgo: string | null };

function accentColor(key: string) {
  return ACCENTS.find((a) => a.key === key)?.swatch ?? "#2dd4bf";
}

function formatDeltaPts(
  delta: number | null,
): { text: string; improved: boolean | null } | null {
  if (delta == null || Number.isNaN(delta)) return null;
  if (Math.abs(delta) < 0.05) return { text: "● flat", improved: null };
  const abs = Math.abs(delta);
  const rounded = abs >= 100 ? Math.round(abs) : Math.round(abs * 10) / 10;
  return {
    text: `${delta > 0 ? "▲" : "▼"} ${rounded} pts`,
    improved: delta > 0,
  };
}

function fadeUp(reduceMotion: boolean, delay: number) {
  return {
    initial: reduceMotion ? false : { opacity: 0, y: 12 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.5, ease: EASE, delay: reduceMotion ? 0 : delay },
  } as const;
}

export function CommandDesk({ models }: { models: DeskModel[] }) {
  const reduceMotion = Boolean(useReducedMotion());
  const [creating, setCreating] = useState(false);
  const totalRuns = models.reduce((sum, m) => sum + m.runCount, 0);
  const activeCount = models.filter((m) => m.runCount > 0).length;

  const best = models.reduce<DeskModel | null>((acc, m) => {
    if (m.latestMatchPct == null) return acc;
    if (!acc || (acc.latestMatchPct ?? -Infinity) < m.latestMatchPct) return m;
    return acc;
  }, null);

  const latest = models
    .filter((m) => m.latestRecordedAt)
    .sort(
      (a, b) =>
        new Date(b.latestRecordedAt!).getTime() -
        new Date(a.latestRecordedAt!).getTime(),
    )[0];

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <HeroKpi best={best} reduceMotion={reduceMotion} />
        <PairedStats
          models={models.length}
          runs={totalRuns}
          active={activeCount}
          reduceMotion={reduceMotion}
        />
        <LatestActivity model={latest ?? null} reduceMotion={reduceMotion} />
      </div>

      <section className="flex flex-col gap-3">
        <motion.div
          {...fadeUp(reduceMotion, 0.18)}
          className="flex items-end justify-between gap-4 px-1"
        >
          <h2 className="font-display text-lg font-semibold tracking-tight">
            Model inventory
          </h2>
          <p className="text-sm text-[color-mix(in_srgb,var(--lab-ink)_68%,transparent)]">
            {models.length} model{models.length === 1 ? "" : "s"}
          </p>
        </motion.div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {models.map((model, index) => (
            <ModelTile
              key={model.id}
              model={model}
              index={index}
              reduceMotion={reduceMotion}
            />
          ))}
          <motion.div
            {...fadeUp(reduceMotion, 0.24 + models.length * 0.05)}
            className={creating ? "col-span-full" : "min-h-[13.5rem]"}
          >
            <CreateModelForm onOpenChange={setCreating} />
          </motion.div>
        </div>
      </section>
    </div>
  );
}

function CardShell({
  children,
  className = "",
  delay,
  reduceMotion,
}: {
  children: React.ReactNode;
  className?: string;
  delay: number;
  reduceMotion: boolean;
}) {
  const spotlight = usePointerSpotlight();
  return (
    <motion.div
      {...fadeUp(reduceMotion, delay)}
      onMouseMove={spotlight.onMouseMove}
      style={spotlight.style}
      className={`lab-panel lab-panel--clip lab-panel--interactive lab-panel--spotlight flex flex-col p-5 ${className}`}
    >
      {children}
    </motion.div>
  );
}

function KpiLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-[0.8125rem] font-medium text-[color-mix(in_srgb,var(--lab-ink)_72%,transparent)]">
      {children}
    </p>
  );
}

function HeroKpi({
  best,
  reduceMotion,
}: {
  best: DeskModel | null;
  reduceMotion: boolean;
}) {
  const counted = useCountUp(best?.latestMatchPct ?? null, 850, 0);
  const delta = formatDeltaPts(best?.matchDelta ?? null);
  const history = best?.matchHistory ?? [];
  const max = history.length ? Math.max(...history) : 0;
  const min = history.length ? Math.min(...history) : 0;

  return (
    <CardShell
      delay={0}
      reduceMotion={reduceMotion}
      className="min-h-[11rem] sm:col-span-2"
    >
      <HeroAreaChart values={history} />
      <KpiLabel>Best match %</KpiLabel>
      <p className="mt-2 font-display text-[clamp(2.25rem,4vw,2.9rem)] font-semibold leading-none tracking-tight text-[var(--lab-teal)] tabular-nums">
        {counted == null ? "—" : `${counted.toFixed(1)}%`}
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        {delta ? (
          <span
            className={`rounded-full border border-current/25 bg-[color-mix(in_srgb,currentColor_10%,transparent)] px-2 py-0.5 text-xs font-semibold tabular-nums ${deltaTextClass(delta.improved)}`}
          >
            {delta.text}
          </span>
        ) : null}
        <span className="text-sm text-[color-mix(in_srgb,var(--lab-ink)_72%,transparent)]">
          {best?.name ?? "No runs yet"}
        </span>
      </div>

      {history.length > 1 ? (
        <div className="mt-auto flex items-end gap-1 pt-4" aria-hidden>
          {history.map((v, i) => {
            const h = 6 + ((v - min) / (max - min || 1)) * 14;
            const isBest = v === max;
            return (
              <span
                key={i}
                className="w-1.5 rounded-sm"
                style={{
                  height: `${h}px`,
                  background: isBest
                    ? "var(--lab-teal)"
                    : "color-mix(in srgb, var(--lab-ink) 18%, transparent)",
                }}
                title={`${v.toFixed(1)}%`}
              />
            );
          })}
          <span className="ml-2 text-[11px] text-[color-mix(in_srgb,var(--lab-ink)_58%,transparent)]">
            run by run
          </span>
        </div>
      ) : null}
    </CardShell>
  );
}

function PairedStats({
  models,
  runs,
  active,
  reduceMotion,
}: {
  models: number;
  runs: number;
  active: number;
  reduceMotion: boolean;
}) {
  const m = useCountUp(models, 700, 0);
  const r = useCountUp(runs, 700, 0);
  return (
    <CardShell delay={0.07} reduceMotion={reduceMotion}>
      <div className="grid grid-cols-2">
        <div className="pr-4">
          <KpiLabel>Models</KpiLabel>
          <p className="mt-2 font-display text-[1.9rem] font-semibold leading-none tracking-tight text-[var(--lab-teal)] tabular-nums">
            {m == null ? "—" : Math.round(m)}
          </p>
        </div>
        <div className="border-l border-[color-mix(in_srgb,var(--lab-ink)_10%,transparent)] pl-4">
          <KpiLabel>Total runs</KpiLabel>
          <p className="mt-2 font-display text-[1.9rem] font-semibold leading-none tracking-tight text-[var(--lab-teal)] tabular-nums">
            {r == null ? "—" : Math.round(r)}
          </p>
        </div>
      </div>
      <p className="mt-auto pt-4 text-sm text-[color-mix(in_srgb,var(--lab-ink)_70%,transparent)]">
        {models === 0
          ? "Create your first model"
          : `${active} with logged history`}
      </p>
    </CardShell>
  );
}

function LatestActivity({
  model,
  reduceMotion,
}: {
  model: DeskModel | null;
  reduceMotion: boolean;
}) {
  return (
    <CardShell delay={0.14} reduceMotion={reduceMotion}>
      <KpiLabel>Latest activity</KpiLabel>
      {model ? (
        <>
          <p className="mt-2 font-display text-[1.9rem] font-semibold leading-none tracking-tight text-[var(--lab-ink)]">
            {model.latestVersionLabel}
          </p>
          <TransitionLink
            href={`/models/${model.id}`}
            className="mt-auto flex items-center gap-2 pt-4 text-sm text-[color-mix(in_srgb,var(--lab-ink)_70%,transparent)] hover:text-[var(--lab-ink)]"
          >
            <span
              className="size-2 shrink-0 rounded-full"
              style={{ background: accentColor(model.accent) }}
            />
            <span className="truncate">{model.name}</span>
            {model.lastRunAgo ? (
              <span className="ml-auto shrink-0 tabular-nums">
                {model.lastRunAgo}
              </span>
            ) : null}
          </TransitionLink>
        </>
      ) : (
        <p className="mt-auto pt-4 text-sm text-[color-mix(in_srgb,var(--lab-ink)_70%,transparent)]">
          No runs logged yet
        </p>
      )}
    </CardShell>
  );
}

function ModelTile({
  model,
  index,
  reduceMotion,
}: {
  model: DeskModel;
  index: number;
  reduceMotion: boolean;
}) {
  const spotlight = usePointerSpotlight();
  const delta = formatDeltaPts(model.matchDelta);
  const match = model.latestMatchPct;
  const barWidth =
    match == null ? 0 : Math.max(4, Math.min(100, Math.round(match)));

  const color = accentColor(model.accent);

  return (
    <motion.div
      {...fadeUp(reduceMotion, 0.22 + index * 0.05)}
      className="min-h-[13.5rem]"
    >
      <TransitionLink
        href={`/models/${model.id}`}
        onMouseMove={spotlight.onMouseMove}
        style={spotlight.style}
        className="lab-panel lab-panel--clip lab-panel--interactive lab-panel--spotlight group/tile flex h-full flex-col p-5"
      >
        <span
          className="absolute inset-x-0 top-0 h-px"
          style={{
            background: `linear-gradient(90deg, transparent, color-mix(in srgb, ${color} 70%, transparent), transparent)`,
          }}
          aria-hidden
        />

        <span className="flex items-start justify-between gap-3">
          <span className="flex min-w-0 items-center gap-2.5">
            <span
              className="lab-live-dot size-2.5 shrink-0 rounded-full"
              style={{ background: color }}
            />
            <span className="truncate font-medium text-[var(--lab-ink)]">
              {model.name}
            </span>
          </span>
          {model.latestVersionLabel ? (
            <span className="shrink-0 rounded-md border border-[color-mix(in_srgb,var(--lab-ink)_14%,transparent)] px-1.5 py-px text-[11px] font-medium text-[color-mix(in_srgb,var(--lab-ink)_72%,transparent)]">
              {model.latestVersionLabel}
            </span>
          ) : null}
        </span>

        <span className="mt-5 flex items-end justify-between gap-4">
          <span className="min-w-0">
            <span className="block text-xs font-medium text-[color-mix(in_srgb,var(--lab-ink)_62%,transparent)]">
              Match
            </span>
            <span className="mt-1.5 block font-display text-[2rem] font-semibold leading-none tabular-nums text-[var(--lab-ink)]">
              {match == null ? "—" : `${match.toFixed(1)}%`}
            </span>
          </span>
          <MiniSparkline
            values={model.matchHistory}
            className="h-10 w-[6.5rem] shrink-0"
            tone={
              delta?.improved === false
                ? "down"
                : delta?.improved === true
                  ? "up"
                  : "neutral"
            }
          />
        </span>

        <span className="mt-3 flex items-center gap-3">
          <span className="lab-match-bar flex-1" aria-hidden>
            <span
              className="lab-match-bar__fill"
              style={{ width: `${barWidth}%` }}
            />
          </span>
          {delta ? (
            <span
              className={`shrink-0 text-[0.8125rem] font-medium tabular-nums ${deltaTextClass(delta.improved)}`}
            >
              {delta.text}
            </span>
          ) : (
            <span className="shrink-0 text-[0.8125rem] text-[color-mix(in_srgb,var(--lab-ink)_55%,transparent)]">
              New
            </span>
          )}
        </span>

        <span className="mt-auto flex items-center justify-between gap-3 border-t border-[color-mix(in_srgb,var(--lab-ink)_8%,transparent)] pt-3.5 text-xs text-[color-mix(in_srgb,var(--lab-ink)_62%,transparent)]">
          <span className="tabular-nums">
            {model.runCount} run{model.runCount === 1 ? "" : "s"}
            {model.lastRunAgo ? ` · ${model.lastRunAgo}` : ""}
          </span>
          <span className="text-sm font-medium text-[var(--lab-teal)] opacity-60 transition-[opacity,transform] duration-150 group-hover/tile:translate-x-[3px] group-hover/tile:opacity-100">
            Open →
          </span>
        </span>
      </TransitionLink>
    </motion.div>
  );
}
