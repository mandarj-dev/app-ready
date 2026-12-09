import Link from "next/link";
import { lockAction } from "@/lib/actions";
import { Button } from "@/components/ui/button";

const NAV = [
  { href: "/", label: "Models" },
  { href: "/", label: "Runs" },
  { href: "/", label: "Metrics" },
  { href: "/", label: "Reports" },
];

export function SiteShell({
  children,
  title = "Command desk",
  subtitle,
  active = "Models",
}: {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  active?: string;
}) {
  return (
    <div className="relative min-h-screen lg:grid lg:grid-cols-[220px_1fr]">
      <aside className="hidden border-r border-[var(--lab-line)] bg-[#0d1016]/80 backdrop-blur-sm lg:flex lg:flex-col lg:gap-1 lg:p-3">
        <Link href="/" className="group px-3 pb-5 pt-3">
          <p className="font-display text-[22px] font-bold tracking-tight">
            Model{" "}
            <span className="text-[var(--lab-teal)] group-hover:brightness-110">
              Lab
            </span>
          </p>
        </Link>
        {NAV.map((item) => {
          const isActive = item.label === active;
          return (
            <Link
              key={item.label}
              href={item.href}
              className={
                isActive
                  ? "rounded-[10px] bg-[rgba(45,212,191,0.12)] px-3 py-2.5 text-sm font-medium text-[var(--lab-teal)]"
                  : "rounded-[10px] px-3 py-2.5 text-sm font-medium text-[var(--lab-muted)] transition-colors hover:bg-white/5 hover:text-[var(--lab-ink)]"
              }
            >
              {item.label}
            </Link>
          );
        })}
        <div className="flex-1" />
        <form action={lockAction}>
          <Button
            type="submit"
            variant="ghost"
            className="w-full justify-start px-3 text-[var(--lab-muted)] hover:bg-white/5 hover:text-[var(--lab-ink)]"
          >
            Lock lab
          </Button>
        </form>
      </aside>

      <div className="relative min-w-0 px-4 py-6 sm:px-6 lg:px-7 lg:py-7">
        <header className="mb-5 flex flex-wrap items-end justify-between gap-4 lg:hidden">
          <Link href="/" className="font-display text-2xl font-bold tracking-tight">
            Model <span className="text-[var(--lab-teal)]">Lab</span>
          </Link>
          <form action={lockAction}>
            <Button
              type="submit"
              variant="outline"
              className="border-[var(--lab-line)] bg-[var(--lab-panel)]"
            >
              Lock lab
            </Button>
          </form>
        </header>

        <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-[clamp(1.6rem,3vw,2.1rem)] font-bold tracking-tight">
              {title}
            </h1>
            <p className="mt-1.5 max-w-xl text-sm text-[var(--lab-muted)]">
              {subtitle ??
                "Track models, watch trends, and log runs from one dark ops surface."}
            </p>
          </div>
          <div className="hidden lg:block">
            <form action={lockAction}>
              <Button
                type="submit"
                variant="outline"
                className="border-[var(--lab-line)] bg-[var(--lab-panel-2)] text-[var(--lab-ink)] hover:bg-white/5"
              >
                Lock lab
              </Button>
            </form>
          </div>
        </div>

        {children}
      </div>
    </div>
  );
}
