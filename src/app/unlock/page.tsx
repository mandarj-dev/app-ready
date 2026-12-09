import { connection } from "next/server";
import { isPasswordConfigured } from "@/lib/auth";
import { UnlockForm } from "@/components/unlock-form";

export const instant = false;

export default async function UnlockPage() {
  await connection();
  const configured = isPasswordConfigured();

  return (
    <div className="relative z-[1] flex min-h-screen items-center justify-center overflow-hidden px-4 py-12">
      <div className="relative w-full max-w-lg">
        <div className="rounded-2xl border border-[var(--lab-line)] bg-[var(--lab-panel)]/90 p-8 shadow-[0_30px_80px_-40px_rgba(0,0,0,0.7)] backdrop-blur">
          <p className="font-display text-4xl font-bold tracking-tight sm:text-5xl">
            Model <span className="text-[var(--lab-teal)]">Lab</span>
          </p>
          <p className="mt-3 text-[var(--lab-muted)]">
            Password-gated ops desk for every model you are leveling up.
          </p>
          <div className="mt-8">
            {configured ? (
              <UnlockForm />
            ) : (
              <p className="rounded-xl border border-[var(--lab-amber)]/30 bg-[rgba(251,191,36,0.1)] px-3 py-3 text-sm text-[var(--lab-ink)]">
                Unlock is unavailable until the lab password is configured for
                this deployment.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
