import { Shimmer } from "@/components/skeletons";

export default function Loading() {
  return (
    <div
      className="relative z-[1] flex min-h-screen flex-col justify-end px-5 pb-16 pt-24 sm:justify-center sm:px-8 sm:pb-12"
      role="status"
      aria-busy="true"
      aria-label="Loading unlock"
    >
      <div className="mx-auto w-full max-w-md space-y-6">
        <Shimmer className="h-14 w-56 sm:h-16 sm:w-72" />
        <Shimmer className="h-4 w-full max-w-sm" />
        <Shimmer className="h-4 w-3/4 max-w-xs" />
        <div className="lab-panel space-y-3 p-4 sm:p-5">
          <Shimmer className="h-12 w-full" />
          <Shimmer className="h-12 w-full" />
        </div>
      </div>
    </div>
  );
}
