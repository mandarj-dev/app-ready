import { connection } from "next/server";
import { isPasswordConfigured } from "@/lib/auth";
import { UnlockForm } from "@/components/unlock-form";

export const instant = false;

export default async function UnlockPage() {
  await connection();
  const configured = isPasswordConfigured();

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-12">
      <div className="pointer-events-none absolute inset-0 lab-grid" />
      <div className="pointer-events-none absolute left-1/2 top-0 h-80 w-80 -translate-x-1/2 rounded-full bg-[var(--lab-teal)]/30 blur-3xl" />
      <div className="relative w-full max-w-lg rounded-[2rem] border border-[var(--lab-ink)]/10 bg-white/80 p-8 shadow-[0_30px_80px_-40px_rgba(15,23,42,0.55)] backdrop-blur">
        <p className="font-display text-5xl tracking-tight text-[var(--lab-ink)]">
          Model <span className="text-[var(--lab-teal)]">Lab</span>
        </p>
        <p className="mt-3 text-[var(--lab-muted)]">
          Password-gated scoreboards for every model you are leveling up.
        </p>
        <div className="mt-8">
          {configured ? (
            <UnlockForm />
          ) : (
            <p className="rounded-xl bg-[var(--lab-amber)]/15 px-3 py-3 text-sm text-[var(--lab-ink)]">
              Unlock is unavailable until the lab password is configured for
              this deployment.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
