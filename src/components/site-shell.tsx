import Link from "next/link";
import { lockAction } from "@/lib/actions";
import { Button } from "@/components/ui/button";

export function SiteShell({
  children,
  subtitle,
}: {
  children: React.ReactNode;
  subtitle?: string;
}) {
  return (
    <div className="relative min-h-screen overflow-hidden">
      <div className="pointer-events-none absolute inset-0 lab-grid opacity-70" />
      <div className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-[var(--lab-teal)]/25 blur-3xl" />
      <div className="pointer-events-none absolute -right-16 top-40 h-80 w-80 rounded-full bg-[var(--lab-amber)]/20 blur-3xl" />
      <div className="relative mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-8 sm:px-6 lg:px-8">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <Link href="/" className="group inline-block">
              <p className="font-display text-4xl tracking-tight text-[var(--lab-ink)] sm:text-5xl">
                Model{" "}
                <span className="text-[var(--lab-teal)] group-hover:text-[var(--lab-amber)] transition-colors">
                  Lab
                </span>
              </p>
            </Link>
            <p className="mt-1 max-w-xl text-sm text-[var(--lab-muted)] sm:text-base">
              {subtitle ??
                "Track versions, plot scores, celebrate the wins."}
            </p>
          </div>
          <form action={lockAction}>
            <Button type="submit" variant="outline" className="border-[var(--lab-ink)]/15">
              Lock lab
            </Button>
          </form>
        </header>
        {children}
      </div>
    </div>
  );
}
