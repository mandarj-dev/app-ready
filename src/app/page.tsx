import { connection } from "next/server";
import { ensureDemoSeed, listModelCards } from "@/lib/data";
import { SiteShell } from "@/components/site-shell";
import { CreateModelForm } from "@/components/create-model-form";
import { TransitionLink } from "@/components/transition-link";
import { ACCENTS } from "@/lib/types";

export const instant = false;

function accentColor(key: string) {
  return ACCENTS.find((a) => a.key === key)?.swatch ?? "#2dd4bf";
}

export default async function HomePage() {
  // DB seed/list can read wall-clock time (e.g. PGlite timestamps); force request time.
  await connection();
  await ensureDemoSeed();
  const models = await listModelCards();

  const totalRuns = models.reduce((sum, m) => sum + m.runCount, 0);
  const best = models.reduce<{ name: string; value: number } | null>((acc, m) => {
    if (m.latestMatchPct == null) return acc;
    if (!acc || m.latestMatchPct > acc.value) {
      return { name: m.name, value: m.latestMatchPct };
    }
    return acc;
  }, null);

  return (
    <SiteShell title="Command desk">
      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi label="Models" value={String(models.length)} delta="+ lab inventory" />
        <Kpi label="Total runs" value={String(totalRuns)} delta="logged versions" />
        <Kpi
          label="Best match %"
          value={best ? `${best.value.toFixed(1)}%` : "—"}
          delta={best?.name ?? "No runs yet"}
        />
        <Kpi
          label="Active models"
          value={String(models.filter((m) => m.runCount > 0).length)}
          delta="with logged history"
          warn={models.length === 0}
        />
      </div>

      <div className="mb-6 flex flex-wrap gap-3">
        {models.map((model) => (
          <TransitionLink
            key={model.id}
            href={`/models/${model.id}`}
            className="lab-panel lab-panel--interactive min-w-[11.5rem] px-4 py-3.5"
            pendingClassName="border-[color-mix(in_srgb,var(--lab-teal)_40%,transparent)]"
          >
            <strong className="block text-[0.9375rem] font-semibold tracking-tight">
              {model.name}
            </strong>
            <span className="mt-1.5 block text-sm text-[var(--lab-muted)]">
              {model.within1dPct == null
                ? "No runs yet"
                : `${model.within1dPct.toFixed(1)}% within 1d · ${
                    model.trend === "up"
                      ? "climbing"
                      : model.trend === "down"
                        ? "dipping"
                        : model.trend === "flat"
                          ? "steady"
                          : "new"
                  }`}
            </span>
          </TransitionLink>
        ))}
        {models.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[var(--lab-line)] px-4 py-3.5 text-sm text-[var(--lab-muted)]">
            Create a model to start switching trackers.
          </div>
        ) : null}
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.7fr)_minmax(280px,0.9fr)]">
        <section className="lab-panel min-w-0">
          <div className="border-b border-[var(--lab-line)] px-6 py-5">
            <h2 className="font-display text-lg font-semibold tracking-tight">
              Model inventory
            </h2>
          </div>
          {models.length === 0 ? (
            <div className="px-6 py-10 text-center text-[var(--lab-muted)]">
              No models yet — create one and start logging versions.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr className="text-left text-sm font-medium text-[color-mix(in_srgb,var(--lab-ink)_65%,transparent)]">
                    <th className="px-6 py-3.5">Model</th>
                    <th className="px-6 py-3.5">Latest match %</th>
                    <th className="px-6 py-3.5">Trend</th>
                    <th className="px-6 py-3.5">Runs</th>
                    <th className="px-6 py-3.5" />
                  </tr>
                </thead>
                <tbody>
                  {models.map((model) => (
                    <tr
                      key={model.id}
                      className="border-t border-[var(--lab-line)] transition hover:bg-[rgba(45,212,191,0.06)]"
                    >
                      <td className="px-6 py-4 font-medium">
                        <span
                          className="mr-2.5 inline-block h-2.5 w-2.5 rounded-full"
                          style={{ background: accentColor(model.accent) }}
                        />
                        {model.name}
                      </td>
                      <td className="px-6 py-4 tabular-nums">
                        {model.latestMatchPct == null
                          ? "—"
                          : `${model.latestMatchPct.toFixed(1)}%`}
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-sm text-[var(--lab-muted)]">
                          {model.trend === "up"
                            ? "Climbing"
                            : model.trend === "down"
                              ? "Dipping"
                              : model.trend === "flat"
                                ? "Steady"
                                : "New"}
                        </span>
                      </td>
                      <td className="px-6 py-4 tabular-nums">{model.runCount}</td>
                      <td className="px-6 py-4 text-right">
                        <TransitionLink
                          href={`/models/${model.id}`}
                          className="text-sm font-semibold text-[var(--lab-teal)] hover:underline"
                        >
                          Open
                        </TransitionLink>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <CreateModelForm />
      </div>
    </SiteShell>
  );
}

function Kpi({
  label,
  value,
  delta,
  warn,
}: {
  label: string;
  value: string;
  delta: string;
  warn?: boolean;
}) {
  return (
    <div className="lab-panel lab-kpi">
      <div>
        <p className="lab-kpi__value">{value}</p>
        <p className="lab-kpi__label mt-1.5">{label}</p>
      </div>
      <p
        className={`lab-kpi__meta ${
          warn ? "text-[var(--lab-amber)]" : ""
        }`}
      >
        {delta}
      </p>
    </div>
  );
}
