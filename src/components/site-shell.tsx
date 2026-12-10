"use client";

import { ArrowLeft, Lock } from "lucide-react";
import { lockAction } from "@/lib/actions";
import { PendingSubmitButton } from "@/components/pending-submit-button";
import { TransitionLink } from "@/components/transition-link";

export function SiteShell({
  children,
  title = "Command desk",
  subtitle,
  actions,
  backHref,
  backLabel = "All models",
}: {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  /** @deprecated Unused. */
  active?: string;
  actions?: React.ReactNode;
  backHref?: string;
  backLabel?: string;
}) {
  return (
    <div className="relative z-[1] min-h-screen">
      <div className="relative w-full min-w-0 px-5 py-7 sm:px-8 lg:px-10 lg:py-9">
        <header className="mb-8 flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 max-w-3xl">
            <TransitionLink
              href="/"
              className="mb-3 inline-flex items-baseline gap-1.5 font-display text-sm font-semibold tracking-tight text-[var(--lab-muted)] transition hover:text-[var(--lab-ink)]"
            >
              Model <span className="text-[var(--lab-teal)]">Lab</span>
            </TransitionLink>

            <div className="flex min-w-0 items-start gap-2.5 sm:gap-3">
              {backHref ? (
                <TransitionLink
                  href={backHref}
                  aria-label={backLabel}
                  title={backLabel}
                  className="group/back mt-1.5 inline-flex size-9 shrink-0 items-center justify-center rounded-md border border-[var(--lab-line)] bg-transparent text-[var(--lab-ink)] transition-[border-color,color,transform] duration-150 hover:border-[color-mix(in_srgb,var(--lab-teal)_40%,transparent)] hover:text-[var(--lab-teal)] focus-visible:ring-2 focus-visible:ring-[var(--lab-teal)]/50 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--background)]"
                >
                  <ArrowLeft
                    className="size-4 transition-transform duration-150 group-hover/back:-translate-x-[3px]"
                    aria-hidden
                  />
                </TransitionLink>
              ) : null}
              <div className="min-w-0">
                <h1 className="font-display text-[clamp(1.75rem,3vw,2.25rem)] font-semibold tracking-tight leading-[1.15]">
                  {title}
                </h1>
                <p className="mt-2 text-[0.9375rem] leading-relaxed text-[color-mix(in_srgb,var(--lab-ink)_72%,transparent)] sm:text-base">
                  {subtitle ??
                    "Compare model runs, watch match trends and log new versions."}
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            {actions}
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
        </header>

        {children}
      </div>
    </div>
  );
}
