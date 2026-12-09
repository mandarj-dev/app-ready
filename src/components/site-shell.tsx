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
  actions,
}: {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  active?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="relative min-h-screen lg:grid lg:grid-cols-[240px_minmax(0,1fr)]">
      <aside className="hidden border-r border-[var(--lab-line)] bg-[#0d1016]/80 backdrop-blur-sm lg:flex lg:flex-col lg:gap-1.5 lg:p-4">
        <Link href="/" className="group px-3 pb-6 pt-2">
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
                  ? "rounded-xl bg-[rgba(45,212,191,0.12)] px-3.5 py-3 text-sm font-medium text-[var(--lab-teal)]"
                  : "rounded-xl px-3.5 py-3 text-sm font-medium text-[var(--lab-muted)] transition-colors hover:bg-white/5 hover:text-[var(--lab-ink)]"
              }
            >
              {item.label}
            </Link>
          );
        })}
        <div className="flex-1" />
        <form action={lockAction} className="px-1 pb-1">
          <Button
            type="submit"
            variant="ghost"
            className="h-10 w-full justify-start px-3.5 text-[var(--lab-muted)] hover:bg-white/5 hover:text-[var(--lab-ink)]"
          >
            Lock lab
          </Button>
        </form>
      </aside>

      <div className="relative min-w-0 px-5 py-7 sm:px-8 lg:px-10 lg:py-9">
        <header className="mb-6 flex flex-wrap items-center justify-between gap-4 lg:hidden">
          <Link href="/" className="font-display text-2xl font-bold tracking-tight">
            Model <span className="text-[var(--lab-teal)]">Lab</span>
          </Link>
          <form action={lockAction}>
            <Button
              type="submit"
              variant="outline"
              className="h-10 border-[var(--lab-line)] bg-[var(--lab-panel)] px-4"
            >
              Lock lab
            </Button>
          </form>
        </header>

        <div className="mb-8 flex flex-wrap items-start justify-between gap-5">
          <div className="min-w-0 max-w-2xl">
            <h1 className="font-display text-[clamp(1.75rem,3vw,2.25rem)] font-bold tracking-tight">
              {title}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[var(--lab-muted)] sm:text-[15px]">
              {subtitle ??
                "Track shipment timing, watch match trends, and log versions from one dark ops surface."}
            </p>
          </div>
          {actions ? (
            <div className="flex flex-wrap items-center gap-3">{actions}</div>
          ) : null}
        </div>

        {children}
      </div>
    </div>
  );
}
