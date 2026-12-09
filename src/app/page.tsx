import Link from "next/link";
import { connection } from "next/server";
import { ensureDemoSeed, listModelCards } from "@/lib/data";
import { SiteShell } from "@/components/site-shell";
import { CreateModelForm } from "@/components/create-model-form";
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
          <Link
            key={model.id}
            href={`/models/${model.id}`}
            className="min-w-[168px] rounded-xl border border-[var(--lab-line)] bg-[var(--lab-panel)] px-4 py-3.5 transition hover:-translate-y-0.5 hover:border-[rgba(45,212,191,0.45)] hover:bg-[rgba(45,212,191,0.08)]"
          >
            <strong className="block text-sm font-bold">{model.name}</strong>
            <span className="mt-1 block text-xs font-medium text-[var(--lab-muted)]">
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
          </Link>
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
                  <tr className="text-left text-[11px] font-bold uppercase tracking-[0.05em] text-[var(--lab-muted)]">
                    <th className="px-6 py-4">Model</th>
                    <th className="px-6 py-4">Latest match %</th>
                    <th className="px-6 py-4">Trend</th>
                    <th className="px-6 py-4">Runs</th>
                    <th className="px-6 py-4" />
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
                        <span className="inline-flex rounded-lg bg-[rgba(52,211,153,0.12)] px-2.5 py-1 text-[11px] font-bold text-[var(--lab-lime)]">
                          {model.trend === "up"
                            ? "↑ Climbing"
                            : model.trend === "down"
                              ? "↓ Dipping"
                              : model.trend === "flat"
                                ? "→ Steady"
                                : "New"}
                        </span>
                      </td>
                      <td className="px-6 py-4 tabular-nums">{model.runCount}</td>
                      <td className="px-6 py-4 text-right">
                        <Link
                          href={`/models/${model.id}`}
                          className="text-sm font-semibold text-[var(--lab-teal)] hover:underline"
                        >
                          Open
                        </Link>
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
    <div className="lab-panel px-5 py-5 transition hover:-translate-y-0.5">
      <div className="text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--lab-muted)]">
        {label}
      </div>
      <div className="font-display mt-3 text-[28px] font-bold tracking-tight tabular-nums">
        {value}
      </div>
      <div
        className={`mt-2 text-xs font-semibold ${
          warn ? "text-[var(--lab-amber)]" : "text-[var(--lab-lime)]"
        }`}
      >
        {delta}
      </div>
    </div>
  );
}
