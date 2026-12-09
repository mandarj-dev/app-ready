import { ensureDemoSeed, listModelCards } from "@/lib/data";
import { SiteShell } from "@/components/site-shell";
import { CreateModelForm } from "@/components/create-model-form";
import { ModelCard } from "@/components/model-card";

export const instant = false;

export default async function HomePage() {
  await ensureDemoSeed();
  const models = await listModelCards();

  return (
    <SiteShell>
      <section className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-4">
          <div className="flex items-end justify-between gap-3">
            <div>
              <h1 className="font-display text-3xl text-[var(--lab-ink)] sm:text-4xl">
                Your models
              </h1>
              <p className="text-[var(--lab-muted)]">
                Each model keeps its own graph, metrics, and high scores.
              </p>
            </div>
          </div>
          {models.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[var(--lab-ink)]/20 bg-white/50 p-8 text-center text-[var(--lab-muted)]">
              No models yet — create one and start logging versions.
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {models.map((model) => (
                <ModelCard key={model.id} model={model} />
              ))}
            </div>
          )}
        </div>
        <CreateModelForm />
      </section>
    </SiteShell>
  );
}
