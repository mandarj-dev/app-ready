import { cn } from "cn";

function Shimmer({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "lab-skeleton relative overflow-hidden rounded-[10px] bg-[color-mix(in_srgb,var(--lab-panel-2)_88%,transparent)]",
        className,
      )}
      aria-hidden
    />
  );
}

/** Matches command desk KPI + table chrome while the home route loads. */
export function DeskSkeleton() {
  return (
    <div
      className="relative z-[1] mx-auto min-h-screen max-w-7xl px-5 py-7 sm:px-8 lg:px-10 lg:py-9"
      role="status"
      aria-busy="true"
      aria-label="Loading command desk"
    >
      <div className="mb-8 space-y-3">
        <Shimmer className="h-4 w-28" />
        <Shimmer className="h-9 w-64 max-w-full" />
        <Shimmer className="h-4 w-full max-w-xl" />
      </div>

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="lab-panel space-y-3 px-5 py-5">
            <Shimmer className="h-3 w-20" />
            <Shimmer className="h-8 w-24" />
            <Shimmer className="h-3 w-28" />
          </div>
        ))}
      </div>

      <div className="mb-6 flex flex-wrap gap-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <Shimmer key={i} className="h-[4.5rem] w-44" />
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.7fr)_minmax(280px,0.9fr)]">
        <div className="lab-panel overflow-hidden">
          <div className="border-b border-[var(--lab-line)] px-6 py-5">
            <Shimmer className="h-5 w-40" />
          </div>
          <div className="space-y-0 px-6 py-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <div
                key={i}
                className="flex items-center gap-4 border-t border-[var(--lab-line)] py-4 first:border-t-0"
              >
                <Shimmer className="size-2.5 shrink-0 rounded-full" />
                <Shimmer className="h-4 flex-1" />
                <Shimmer className="h-4 w-16" />
                <Shimmer className="h-4 w-20" />
              </div>
            ))}
          </div>
        </div>
        <div className="lab-panel space-y-4 p-6">
          <Shimmer className="h-5 w-36" />
          <Shimmer className="h-11 w-full" />
          <Shimmer className="h-11 w-full" />
          <Shimmer className="h-11 w-full" />
        </div>
      </div>
      <span className="sr-only">Loading command desk…</span>
    </div>
  );
}

/** Matches model board KPI + chart cards while a model route loads. */
export function ModelBoardSkeleton() {
  return (
    <div
      className="relative z-[1] mx-auto min-h-screen max-w-7xl px-5 py-7 sm:px-8 lg:px-10 lg:py-9"
      role="status"
      aria-busy="true"
      aria-label="Loading model board"
    >
      <div className="mb-8 space-y-3">
        <Shimmer className="h-4 w-28" />
        <div className="flex items-center gap-3">
          <Shimmer className="size-9 shrink-0" />
          <div className="space-y-2">
            <Shimmer className="h-9 w-52 max-w-full" />
            <Shimmer className="h-4 w-80 max-w-full" />
          </div>
        </div>
      </div>

      <div className="mb-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="lab-panel space-y-3 px-5 py-5">
            <Shimmer className="h-3 w-24" />
            <Shimmer className="h-8 w-20" />
            <Shimmer className="h-3 w-32" />
          </div>
        ))}
      </div>

      <div className="mb-6 lab-panel space-y-4 p-5 sm:p-6">
        <Shimmer className="h-5 w-56" />
        <Shimmer className="h-4 w-72 max-w-full" />
        <Shimmer className="h-[22rem] w-full rounded-[13px]" />
      </div>

      <div className="lab-panel space-y-4 p-5 sm:p-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-2">
            <Shimmer className="h-5 w-40" />
            <Shimmer className="h-4 w-64 max-w-full" />
          </div>
          <Shimmer className="h-10 w-36" />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {Array.from({ length: 6 }).map((_, i) => (
            <Shimmer key={i} className="h-7 w-24 rounded-[9px]" />
          ))}
        </div>
        <Shimmer className="h-[26rem] w-full rounded-[13px]" />
      </div>
      <span className="sr-only">Loading model board…</span>
    </div>
  );
}

export { Shimmer };
