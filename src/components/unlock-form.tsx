"use client";

import { useActionState } from "react";
import { unlockAction } from "@/lib/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function UnlockForm({ sampleHint }: { sampleHint?: string }) {
  const [state, action, pending] = useActionState(unlockAction, null);

  return (
    <form action={action} className="flex w-full max-w-md flex-col gap-4">
      <div className="space-y-2">
        <Label htmlFor="password">Lab password</Label>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          placeholder="Enter password"
          className="h-12 bg-white/80 text-base"
        />
      </div>
      {state?.error ? (
        <p className="text-sm font-medium text-rose-600" role="alert">
          {state.error}
        </p>
      ) : null}
      {sampleHint ? (
        <p className="rounded-xl bg-[var(--lab-amber)]/15 px-3 py-2 text-sm text-[var(--lab-ink)]">
          Sample unlock password: <strong>{sampleHint}</strong>
        </p>
      ) : null}
      <Button
        type="submit"
        disabled={pending}
        className="h-12 bg-[var(--lab-teal)] text-base font-semibold text-white hover:bg-[var(--lab-teal)]/90"
      >
        {pending ? "Checking…" : "Enter the lab"}
      </Button>
    </form>
  );
}
