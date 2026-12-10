import { Loader2 } from "lucide-react";
import { cn } from "cn";

export function Spinner({
  className,
  label,
}: {
  className?: string;
  label?: string;
}) {
  return (
    <span className="inline-flex items-center gap-2">
      <Loader2
        className={cn("size-4 shrink-0 animate-spin", className)}
        aria-hidden
      />
      {label ? <span>{label}</span> : null}
    </span>
  );
}
