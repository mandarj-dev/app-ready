"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Plus } from "lucide-react";
import { createModelAction } from "@/lib/actions";
import { ACCENTS } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/spinner";

const EASE = [0.2, 0.7, 0.2, 1] as const;

/** Collapsed "+ New model" prompt that expands into the form in place. */
export function CreateModelForm({
  onOpenChange,
}: {
  onOpenChange?: (open: boolean) => void;
}) {
  const [state, action, pending] = useActionState(createModelAction, null);
  const [open, setOpenState] = useState(false);
  const setOpen = (next: boolean) => {
    setOpenState(next);
    onOpenChange?.(next);
  };
  const [name, setName] = useState("");
  const [accent, setAccent] = useState<string>("teal");
  const inputRef = useRef<HTMLInputElement>(null);
  const reduceMotion = useReducedMotion();
  const canSubmit = name.trim().length > 0 && !pending;
  const swatch = ACCENTS.find((a) => a.key === accent)?.swatch ?? "#2dd4bf";

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  return (
    <AnimatePresence mode="wait" initial={false}>
      {!open ? (
        <motion.button
          key="prompt"
          type="button"
          onClick={() => setOpen(true)}
          initial={reduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          className="group/new flex h-full min-h-[13.5rem] w-full flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-[color-mix(in_srgb,var(--lab-ink)_18%,transparent)] px-5 py-6 text-sm font-medium text-[color-mix(in_srgb,var(--lab-ink)_70%,transparent)] transition hover:border-[color-mix(in_srgb,var(--lab-teal)_50%,transparent)] hover:bg-[color-mix(in_srgb,var(--lab-teal)_5%,transparent)] hover:text-[var(--lab-teal)]"
        >
          <span className="flex size-10 items-center justify-center rounded-full border border-current/30">
            <Plus
              className="size-4 transition-transform duration-150 group-hover/new:rotate-90"
              aria-hidden
            />
          </span>
          New model
          <span className="text-xs font-normal text-[color-mix(in_srgb,var(--lab-ink)_55%,transparent)]">
            Fresh scoreboard with starter metrics
          </span>
        </motion.button>
      ) : (
        <motion.form
          key="form"
          action={action}
          initial={reduceMotion ? false : { opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.3, ease: EASE }}
          className="lab-panel overflow-hidden"
        >
          <div className="flex flex-col gap-5 p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="font-display text-base font-semibold tracking-tight">
                  New model
                </h3>
                <p className="mt-1 text-sm text-[color-mix(in_srgb,var(--lab-ink)_70%,transparent)]">
                  Fresh scoreboard, starter metrics, ready to log.
                </p>
              </div>
              <span
                className="inline-flex max-w-[16rem] items-center gap-2 rounded-full border px-3 py-1 text-sm font-medium"
                style={{
                  borderColor: `color-mix(in srgb, ${swatch} 45%, transparent)`,
                  background: `color-mix(in srgb, ${swatch} 12%, transparent)`,
                  color: swatch,
                }}
                aria-label="Preview"
              >
                <span
                  className="size-2 shrink-0 rounded-full"
                  style={{ background: swatch }}
                />
                <span className="truncate">{name.trim() || "Model name"}</span>
              </span>
            </div>

            <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_auto]">
              <div className="space-y-2">
                <Label htmlFor="name">Name</Label>
                <Input
                  ref={inputRef}
                  id="name"
                  name="name"
                  required
                  disabled={pending}
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Escape") setOpen(false);
                  }}
                  placeholder="e.g. Retrieval Scout"
                  className="lab-input h-11"
                />
                <p className="text-[0.8125rem] text-[color-mix(in_srgb,var(--lab-ink)_68%,transparent)]">
                  Shown in the inventory and on the model&apos;s page.
                </p>
              </div>

              <div className="space-y-2">
                <Label id="accent-label">Accent</Label>
                <input type="hidden" name="accent" value={accent} />
                <div
                  role="radiogroup"
                  aria-labelledby="accent-label"
                  className="flex h-11 items-center gap-2.5"
                >
                  {ACCENTS.map((item) => {
                    const selected = accent === item.key;
                    return (
                      <button
                        key={item.key}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        aria-label={item.label}
                        disabled={pending}
                        onClick={() => setAccent(item.key)}
                        className={
                          selected
                            ? "flex size-9 items-center justify-center rounded-full ring-2 ring-[var(--lab-teal)] ring-offset-2 ring-offset-[var(--lab-panel)] transition"
                            : "flex size-9 items-center justify-center rounded-full ring-1 ring-[color-mix(in_srgb,var(--lab-ink)_18%,transparent)] transition hover:ring-[color-mix(in_srgb,var(--lab-ink)_35%,transparent)]"
                        }
                      >
                        <span
                          className="size-6 rounded-full"
                          style={{ background: item.swatch }}
                          aria-hidden
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {state?.error ? (
              <p className="text-sm text-[var(--destructive)]" role="alert">
                {state.error}
              </p>
            ) : null}

            <div className="flex flex-wrap items-center justify-end gap-2">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setOpen(false)}
                disabled={pending}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant={canSubmit ? "default" : "secondary"}
                aria-disabled={!canSubmit}
                onClick={(event) => {
                  if (!canSubmit) event.preventDefault();
                }}
                className={
                  canSubmit
                    ? "min-w-[9.5rem]"
                    : "min-w-[9.5rem] cursor-not-allowed border-[color-mix(in_srgb,var(--lab-ink)_18%,transparent)] bg-[color-mix(in_srgb,var(--lab-ink)_6%,transparent)] text-[color-mix(in_srgb,var(--lab-ink)_55%,transparent)]"
                }
              >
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
          </div>
        </motion.form>
      )}
    </AnimatePresence>
  );
}
