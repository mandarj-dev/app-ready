"use client";

import { usePathname } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";

const EASE = [0.2, 0.7, 0.2, 1] as const;

/**
 * Page enter transition for App Router.
 * Uses Motion (framer-motion) — better fit than GSAP for React route trees.
 * Enter-only: RSC swaps don't reliably run exit animations.
 */
export function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      key={pathname}
      initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: reduceMotion ? 0.12 : 0.45,
        ease: EASE,
      }}
      className="relative z-[1] flex min-h-0 flex-1 flex-col"
    >
      {children}
    </motion.div>
  );
}
