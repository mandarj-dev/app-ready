import { connection } from "next/server";
import { ensureDemoSeed, listModelCards } from "@/lib/data";
import { SiteShell } from "@/components/site-shell";
import { CommandDesk, type DeskModel } from "@/components/command-desk";

export const instant = false;

/** Server-computed so client hydration never sees a different clock. */
function timeAgo(iso: string | null, now: number): string | null {
  if (!iso) return null;
  const diff = Math.max(0, now - new Date(iso).getTime());
  const min = Math.floor(diff / 60_000);
  if (min < 1) return "just now";
  if (min < 60) return `${min}m ago`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}h ago`;
  const day = Math.floor(hr / 24);
  if (day < 30) return `${day}d ago`;
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

export default async function HomePage() {
  // DB seed/list can read wall-clock time (e.g. PGlite timestamps); force request time.
  await connection();
  await ensureDemoSeed();
  const cards = await listModelCards();
  const now = Date.now();
  const models: DeskModel[] = cards.map((card) => ({
    ...card,
    lastRunAgo: timeAgo(card.latestRecordedAt, now),
  }));

  return (
    <SiteShell
      title="Command desk"
      subtitle="Compare model runs, watch match trends and log new versions."
    >
      <CommandDesk models={models} />
    </SiteShell>
  );
}
