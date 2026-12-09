"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

type Ripple = {
  id: number;
  x: number;
  y: number;
};

/**
 * Soft click ripples on interactive targets — immediate feedback while
 * navigation / server work continues in the background.
 */
export function ClickFeedback() {
  const reduceMotion = useReducedMotion();
  const [ripples, setRipples] = useState<Ripple[]>([]);

  useEffect(() => {
    if (reduceMotion) return;

    let id = 0;
    function onPointerDown(event: PointerEvent) {
      if (event.button !== 0) return;
      const target = event.target as Element | null;
      if (!target?.closest) return;

      const interactive = target.closest(
        "a, button, [role='button'], summary, .cursor-pointer, input[type='submit'], input[type='button']",
      );
      if (!interactive) return;
      if (
        interactive instanceof HTMLElement &&
        (interactive.hasAttribute("disabled") ||
          interactive.getAttribute("aria-disabled") === "true")
      ) {
        return;
      }

      const nextId = ++id;
      setRipples((current) => [
        ...current.slice(-4),
        { id: nextId, x: event.clientX, y: event.clientY },
      ]);
    }

    document.addEventListener("pointerdown", onPointerDown, true);
    return () => document.removeEventListener("pointerdown", onPointerDown, true);
  }, [reduceMotion]);

  function remove(id: number) {
    setRipples((current) => current.filter((ripple) => ripple.id !== id));
  }

  return (
    <div
      className="pointer-events-none fixed inset-0 z-[90] overflow-hidden"
      aria-hidden
    >
      <AnimatePresence>
        {ripples.map((ripple) => (
          <motion.span
            key={ripple.id}
            className="absolute size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[color-mix(in_srgb,var(--lab-teal)_35%,transparent)]"
            style={{ left: ripple.x, top: ripple.y }}
            initial={{ scale: 0.4, opacity: 0.55 }}
            animate={{ scale: 14, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45, ease: [0.2, 0.7, 0.2, 1] }}
            onAnimationComplete={() => remove(ripple.id)}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}
