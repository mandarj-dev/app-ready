"use client";

import { useActionState } from "react";
import { createModelAction } from "@/lib/actions";
import { ACCENTS } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function CreateModelForm() {
  const [state, action, pending] = useActionState(createModelAction, null);

  return (
    <form
      action={action}
      className="flex flex-col gap-4 rounded-2xl border border-[var(--lab-ink)]/10 bg-white/70 p-5 shadow-[0_20px_50px_-30px_rgba(15,23,42,0.45)] backdrop-blur"
    >
      <div>
        <h2 className="font-display text-2xl text-[var(--lab-ink)]">
          Add a model
        </h2>
        <p className="text-sm text-[var(--lab-muted)]">
          Fresh scoreboard, starter metrics, ready to log.
        </p>
      </div>
      <div className="space-y-2">
        <Label htmlFor="name">Name</Label>
        <Input
          id="name"
          name="name"
          required
          placeholder="Vision Scout"
          className="bg-white"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="accent">Accent</Label>
        <select
          id="accent"
          name="accent"
          defaultValue="teal"
          className="flex h-10 w-full rounded-lg border border-input bg-white px-3 text-sm"
        >
          {ACCENTS.map((a) => (
            <option key={a.key} value={a.key}>
              {a.label}
            </option>
          ))}
        </select>
      </div>
      {state?.error ? (
        <p className="text-sm text-rose-600" role="alert">
          {state.error}
        </p>
      ) : null}
      <Button
        type="submit"
        disabled={pending}
        className="bg-[var(--lab-ink)] text-white hover:bg-[var(--lab-ink)]/90"
      >
        {pending ? "Creating…" : "Create model"}
      </Button>
    </form>
  );
}
