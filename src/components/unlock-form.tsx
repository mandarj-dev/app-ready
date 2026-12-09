"use client";

import { useActionState } from "react";
import { KeyRound } from "lucide-react";
import { unlockAction } from "@/lib/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/spinner";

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
          disabled={pending}
          placeholder="Enter password"
          className="lab-input h-12 border-[var(--lab-line)] bg-[#0d1016] text-base"
        />
      </div>
      {state?.error ? (
        <p className="text-sm font-medium text-[var(--destructive)]" role="alert">
          {state.error}
        </p>
      ) : null}
      <Button type="submit" size="lg" disabled={pending} className="w-full text-base">
        {pending ? (
          <Spinner label="Checking…" />
        ) : (
          <>
            <KeyRound className="size-4" aria-hidden />
            Enter the lab
          </>
        )}
      </Button>
    </form>
  );
}
