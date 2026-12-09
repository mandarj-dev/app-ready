import { Spinner } from "@/components/spinner";

export function RouteLoading({ label = "Loading…" }: { label?: string }) {
  return (
    <div className="relative z-[1] flex min-h-[40vh] items-center justify-center px-6 py-16">
      <div className="flex flex-col items-center gap-3 rounded-2xl border border-[var(--lab-line)] bg-[var(--lab-panel)]/80 px-8 py-7 text-sm font-medium text-[var(--lab-muted)] shadow-[0_24px_60px_-36px_rgba(0,0,0,0.7)] backdrop-blur">
        <Spinner className="size-5 text-[var(--lab-teal)]" />
        <p>{label}</p>
      </div>
    </div>
  );
}
