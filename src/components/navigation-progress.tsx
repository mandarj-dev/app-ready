"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useNavPending } from "@/components/nav-pending";

function isInternalNav(anchor: HTMLAnchorElement): boolean {
  if (anchor.target && anchor.target !== "_self") return false;
  if (anchor.hasAttribute("download")) return false;
  const href = anchor.getAttribute("href");
  if (
    !href ||
    href.startsWith("#") ||
    href.startsWith("mailto:") ||
    href.startsWith("tel:")
  ) {
    return false;
  }
  try {
    const url = new URL(anchor.href, window.location.href);
    if (url.origin !== window.location.origin) return false;
    return (
      url.pathname !== window.location.pathname ||
      url.search !== window.location.search
    );
  } catch {
    return false;
  }
}

/** Thin teal progress bar for in-app navigations + TransitionLink pending. */
export function NavigationProgress() {
  const pathname = usePathname();
  const { pending: linkPending, start, stop } = useNavPending();
  const [clickActive, setClickActive] = useState(false);
  const timerRef = useRef<number | null>(null);
  const reduceMotion = useReducedMotion();
  const active = clickActive || linkPending;

  useEffect(() => {
    setClickActive(false);
    stop();
    if (timerRef.current != null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, [pathname, stop]);

  useEffect(() => {
    function onClick(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
      }
      const target = event.target as Element | null;
      const anchor = target?.closest?.("a") as HTMLAnchorElement | null;
      if (!anchor || !isInternalNav(anchor)) return;
      setClickActive(true);
      start();
      if (timerRef.current != null) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => {
        setClickActive(false);
        stop();
      }, 8000);
    }

    document.addEventListener("click", onClick, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      if (timerRef.current != null) window.clearTimeout(timerRef.current);
    };
  }, [start, stop]);

  return (
    <AnimatePresence>
      {active ? (
        <motion.div
          key="nav-progress"
          className="pointer-events-none fixed inset-x-0 top-0 z-[80] h-0.5 overflow-hidden"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          role="progressbar"
          aria-label="Loading page"
          aria-busy="true"
        >
          <motion.div
            className="h-full w-1/3 rounded-sm bg-[var(--lab-teal)]"
            initial={{ x: "-100%" }}
            animate={
              reduceMotion
                ? { x: "180%" }
                : { x: ["-100%", "320%"] }
            }
            transition={
              reduceMotion
                ? { duration: 0.6, ease: "linear" }
                : {
                    duration: 1.1,
                    ease: "easeInOut",
                    repeat: Infinity,
                  }
            }
          />
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
