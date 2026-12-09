"use client";

import { motion, useReducedMotion } from "framer-motion";
import { UnlockForm } from "@/components/unlock-form";

const EASE = [0.2, 0.7, 0.2, 1] as const;

export function UnlockScreen({ configured }: { configured: boolean }) {
  const reduceMotion = useReducedMotion();

  return (
    <div className="relative z-[1] flex min-h-screen flex-col justify-end overflow-hidden px-5 pb-16 pt-24 sm:justify-center sm:px-8 sm:pb-12 sm:pt-12">
      {/* Soft brand wash — one atmospheric plane behind the copy */}
      <div
        className="pointer-events-none absolute inset-0 -z-10"
        aria-hidden
      >
        <div className="absolute inset-x-0 top-0 h-[55vh] bg-[radial-gradient(ellipse_at_20%_10%,color-mix(in_srgb,var(--lab-teal)_14%,transparent),transparent_55%)]" />
        <div className="absolute inset-x-0 bottom-0 h-[40vh] bg-[linear-gradient(to_top,color-mix(in_srgb,var(--background)_90%,black),transparent)]" />
      </div>

      <div className="mx-auto w-full max-w-md">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: EASE }}
        >
          <p className="font-display text-[clamp(2.75rem,9vw,4.25rem)] font-semibold leading-[0.95] tracking-tight text-[var(--lab-ink)]">
            Model{" "}
            <span className="text-[var(--lab-teal)]">Lab</span>
          </p>
          <p className="mt-4 max-w-sm text-[0.975rem] leading-relaxed text-[color-mix(in_srgb,var(--lab-ink)_70%,transparent)] sm:text-base">
            Track shipment timing, watch match trends, and log versions from one
            quiet ops desk.
          </p>
        </motion.div>

        <motion.div
          className="mt-10"
          initial={reduceMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: EASE, delay: 0.1 }}
        >
          {configured ? (
            <div className="lab-panel p-4 sm:p-5">
              <UnlockForm />
            </div>
          ) : (
            <div className="lab-panel border-[color-mix(in_srgb,var(--lab-amber)_28%,transparent)] p-5">
              <p className="text-sm leading-relaxed text-[var(--lab-ink)]">
                Unlock is unavailable until the lab password is configured for
                this deployment.
              </p>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
