"use client";

import { useActionState } from "react";
import { Plus } from "lucide-react";
import { createModelAction } from "@/lib/actions";
import { ACCENTS } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/spinner";

export function CreateModelForm() {
  const [state, action, pending] = useActionState(createModelAction, null);

  return (
    <form action={action} className="lab-panel flex min-w-0 flex-col">
      <div className="border-b border-[var(--lab-line)] px-6 py-5">
        <h2 className="font-display text-lg font-semibold tracking-tight">
          Create model
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-[var(--lab-muted)]">
          Fresh scoreboard, starter metrics, ready to log.
        </p>
      </div>
      <div className="flex flex-col gap-5 px-6 py-6">
        <div className="space-y-2">
          <Label
            htmlFor="name"
            className="text-[11px] uppercase tracking-[0.05em] text-[var(--lab-muted)]"
          >
            Name
          </Label>
          <Input
            id="name"
            name="name"
            required
            disabled={pending}
            placeholder="e.g. Retrieval Scout"
            className="lab-input h-11 border-[var(--lab-line)] bg-[#0d1016]"
          />
        </div>
        <div className="space-y-2">
          <Label
            htmlFor="accent"
            className="text-[11px] uppercase tracking-[0.05em] text-[var(--lab-muted)]"
          >
            Accent
          </Label>
          <select
            id="accent"
            name="accent"
            defaultValue="teal"
            disabled={pending}
            className="lab-input flex h-11 w-full rounded-lg border border-[var(--lab-line)] bg-[#0d1016] px-3 text-sm"
          >
            {ACCENTS.map((a) => (
              <option key={a.key} value={a.key}>
                {a.label}
              </option>
            ))}
          </select>
        </div>
        {state?.error ? (
          <p className="text-sm text-[var(--destructive)]" role="alert">
            {state.error}
          </p>
        ) : null}
        <Button type="submit" size="lg" disabled={pending} className="mt-1 w-full">
          {pending ? (
            <Spinner label="Creating…" />
          ) : (
            <>
              <Plus className="size-4" aria-hidden />
              Create model
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
