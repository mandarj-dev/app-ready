"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import confetti from "canvas-confetti";
import { toast } from "sonner";
import { logRunAction } from "@/lib/actions";
import { ENCOURAGEMENTS, type MetricDefinition } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function LogRunForm({
  modelId,
  metrics,
  onImproved,
}: {
  modelId: string;
  metrics: MetricDefinition[];
  onImproved: () => void;
}) {
  const router = useRouter();
  const bound = logRunAction.bind(null, modelId);
  const [state, action, pending] = useActionState(bound, null);
  const [formKey, setFormKey] = useState(0);

  useEffect(() => {
    if (!state) return;
    if (state.error) {
      toast.error(state.error);
      return;
    }
    if (state.improved) {
      const line =
        ENCOURAGEMENTS[Math.floor(Math.random() * ENCOURAGEMENTS.length)];
      toast.success(line);
      confetti({
        particleCount: 120,
        spread: 70,
        origin: { y: 0.65 },
        colors: ["#0d9488", "#d97706", "#65a30d", "#0284c7"],
      });
      onImproved();
      setFormKey((k) => k + 1);
      router.refresh();
    } else if (state.message === "saved") {
      toast.message("Saved — logged without a new high.");
      setFormKey((k) => k + 1);
      router.refresh();
    }
  }, [state, onImproved, router]);

  return (
    <form
      key={formKey}
      action={action}
      className="flex flex-col gap-4 rounded-2xl border border-[var(--lab-ink)]/10 bg-white/80 p-5"
    >
      <div>
        <h2 className="font-display text-2xl text-[var(--lab-ink)]">
          Log result
        </h2>
        <p className="text-sm text-[var(--lab-muted)]">
          Drop a version and scores. Wins get confetti.
        </p>
      </div>
      <div className="space-y-2">
        <Label htmlFor="version_label">Version</Label>
        <Input
          id="version_label"
          name="version_label"
          required
          placeholder="v0.4"
          className="bg-white"
        />
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        {metrics.map((metric) => (
          <div key={metric.id} className="space-y-2">
            <Label htmlFor={`metric-${metric.key}`}>
              {metric.label}
              {metric.unit ? ` (${metric.unit})` : ""}
            </Label>
            <Input
              id={`metric-${metric.key}`}
              name={`metric:${metric.key}`}
              type="number"
              step="any"
              placeholder="0"
              className="bg-white"
            />
          </div>
        ))}
      </div>
      <div className="space-y-2">
        <Label htmlFor="notes">Notes</Label>
        <Textarea
          id="notes"
          name="notes"
          placeholder="What changed in this run?"
          className="bg-white"
        />
      </div>
      <Button
        type="submit"
        disabled={pending}
        className="bg-[var(--lab-teal)] text-white hover:bg-[var(--lab-teal)]/90"
      >
        {pending ? "Saving…" : "Log run"}
      </Button>
    </form>
  );
}
