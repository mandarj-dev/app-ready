"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Boxes, Lock } from "lucide-react";
import { lockAction } from "@/lib/actions";
import { PendingSubmitButton } from "@/components/pending-submit-button";

const NAV = [
  {
    href: "/",
    label: "Models",
    icon: Boxes,
    match: (path: string) => path === "/" || path.startsWith("/models"),
  },
] as const;

export function SiteShell({
  children,
  title = "Command desk",
  subtitle,
  actions,
}: {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  /** @deprecated Unused — active nav is derived from the pathname. */
  active?: string;
  actions?: React.ReactNode;
}) {
  const pathname = usePathname() || "/";

  return (
    <div className="relative z-[1] min-h-screen lg:grid lg:grid-cols-[220px_minmax(0,1fr)]">
      <aside className="hidden border-r border-[var(--lab-line)] bg-[#0d1016]/85 backdrop-blur-sm lg:flex lg:flex-col lg:gap-1.5 lg:p-4">
        <Link href="/" className="group px-3 pb-6 pt-2">
          <p className="font-display text-[22px] font-bold tracking-tight">
            Model{" "}
            <span className="text-[var(--lab-teal)] group-hover:brightness-110">
              Lab
            </span>
          </p>
          <p className="mt-1 text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--lab-muted)]">
            Ops desk
          </p>
        </Link>

        <p className="px-3.5 pb-1 text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--lab-muted)]">
          Navigate
        </p>
        {NAV.map((item) => {
          const isActive = item.match(pathname);
          const Icon = item.icon;
          return (
            <Link
              key={item.label}
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              className={
                isActive
                  ? "inline-flex items-center gap-2.5 rounded-xl bg-[rgba(45,212,191,0.12)] px-3.5 py-3 text-sm font-semibold text-[var(--lab-teal)] ring-1 ring-[rgba(45,212,191,0.28)]"
                  : "inline-flex items-center gap-2.5 rounded-xl px-3.5 py-3 text-sm font-medium text-[var(--lab-muted)] transition-colors hover:bg-white/5 hover:text-[var(--lab-ink)]"
              }
            >
              <Icon className="size-4 shrink-0 opacity-90" aria-hidden />
              {item.label}
            </Link>
          );
        })}

        <div className="flex-1" />
        <form action={lockAction} className="mt-3 px-1 pb-1">
          <PendingSubmitButton
            variant="ghost"
            className="w-full justify-start px-3.5"
            pendingLabel="Locking…"
            idleIcon={<Lock className="size-4 opacity-90" aria-hidden />}
          >
            Lock lab
          </PendingSubmitButton>
        </form>
      </aside>

      <div className="relative min-w-0 px-5 py-7 sm:px-8 lg:px-10 lg:py-9">
        <header className="mb-6 space-y-3 lg:hidden">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <Link href="/" className="font-display text-2xl font-bold tracking-tight">
              Model <span className="text-[var(--lab-teal)]">Lab</span>
            </Link>
            <div className="flex items-center gap-2">
              <Link
                href="/"
                aria-current={
                  pathname === "/" || pathname.startsWith("/models")
                    ? "page"
                    : undefined
                }
                className="inline-flex items-center gap-1.5 rounded-lg border border-[rgba(45,212,191,0.35)] bg-[rgba(45,212,191,0.1)] px-3 py-1.5 text-xs font-semibold text-[var(--lab-teal)]"
              >
                <Boxes className="size-3.5" aria-hidden />
                Models
              </Link>
              <form action={lockAction}>
                <PendingSubmitButton
                  variant="outline"
                  size="sm"
                  pendingLabel="Locking…"
                  idleIcon={<Lock className="size-3.5" aria-hidden />}
                >
                  Lock lab
                </PendingSubmitButton>
              </form>
            </div>
          </div>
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
