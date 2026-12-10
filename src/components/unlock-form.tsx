"use client";

import { useActionState } from "react";
import { ArrowRight } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { unlockAction } from "@/lib/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/spinner";

const EASE = [0.2, 0.7, 0.2, 1] as const;

export function UnlockForm() {
  const [state, action, pending] = useActionState(unlockAction, null);
  const reduceMotion = useReducedMotion();

  return (
    <motion.form
      action={action}
      className="flex w-full flex-col gap-3"
      initial={reduceMotion ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: EASE, delay: 0.18 }}
    >
      <label className="sr-only" htmlFor="password">
        Password
      </label>
      <Input
        id="password"
        name="password"
        type="password"
        autoComplete="current-password"
        required
        autoFocus
        disabled={pending}
        placeholder="Password"
        className="lab-input h-12 border-[var(--lab-line)] bg-[var(--lab-panel-2)] px-4 text-base tracking-wide placeholder:text-[var(--lab-muted)]"
      />
      {state?.error ? (
        <p
          className="text-sm font-medium text-[var(--destructive)]"
          role="alert"
        >
          {state.error}
        </p>
      ) : null}
      <Button
        type="submit"
        size="lg"
        disabled={pending}
        className="h-12 w-full gap-2 text-base"
      >
        {pending ? (
          <Spinner label="Checking…" />
        ) : (
          <>
            Enter
            <ArrowRight className="size-4" aria-hidden />
          </>
        )}
      </Button>
    </motion.form>
  );
}
