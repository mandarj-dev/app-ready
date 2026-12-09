import { DeskSkeleton } from "@/components/skeletons";

/** @deprecated Prefer DeskSkeleton / ModelBoardSkeleton in route loading.tsx */
export function RouteLoading({ label = "Loading…" }: { label?: string }) {
  return (
    <div aria-label={label}>
      <DeskSkeleton />
    </div>
  );
}
