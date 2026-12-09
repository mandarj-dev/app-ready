"use client";

import { useActionState } from "react";
import { unlockAction } from "@/lib/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function UnlockForm() {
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
          className="lab-input h-12 border-[var(--lab-line)] bg-[#0d1016] text-base"
        />
      </div>
      {state?.error ? (
        <p className="text-sm font-medium text-[var(--destructive)]" role="alert">
          {state.error}
        </p>
      ) : null}
      <Button
        type="submit"
        disabled={pending}
        className="h-12 bg-[var(--lab-teal)] text-base font-semibold text-[var(--primary-foreground)] hover:brightness-110"
      >
        {pending ? "Checking…" : "Enter the lab"}
      </Button>
    </form>
  );
}
