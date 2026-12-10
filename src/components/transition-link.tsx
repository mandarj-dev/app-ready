"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useCallback,
  useTransition,
  type ComponentProps,
  type MouseEvent,
} from "react";
import { cn } from "cn";
import { useNavPending } from "@/components/nav-pending";

type Props = ComponentProps<typeof Link> & {
  pendingClassName?: string;
};

/**
 * Link that shows pending UI immediately, then navigates in a transition
 * so skeletons / progress can run while the next route loads.
 */
export function TransitionLink({
  href,
  className,
  pendingClassName,
  onClick,
  replace,
  scroll,
  children,
  ...props
}: Props) {
  const router = useRouter();
  const { start, stop } = useNavPending();
  const [pending, startTransition] = useTransition();

  const handleClick = useCallback(
    (event: MouseEvent<HTMLAnchorElement>) => {
      onClick?.(event);
      if (event.defaultPrevented) return;
      if (event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
      }
      if (props.target && props.target !== "_self") return;

      const url = typeof href === "string" ? href : href.pathname ?? "/";
      event.preventDefault();
      start();
      startTransition(() => {
        try {
          if (replace) {
            router.replace(url, { scroll });
          } else {
            router.push(url, { scroll });
          }
        } finally {
          // Pathname effect also clears; this covers soft failures.
          window.setTimeout(stop, 50);
        }
      });
    },
    [href, onClick, props.target, replace, router, scroll, start, stop],
  );

  return (
    <Link
      href={href}
      onClick={handleClick}
      aria-busy={pending || undefined}
      data-pending={pending ? "" : undefined}
      className={cn(
        "transition-[opacity,transform,border-color,background-color] duration-150",
        className,
        pending && "pointer-events-none scale-[0.99] opacity-70",
        pending && pendingClassName,
      )}
      {...props}
    >
      {children}
    </Link>
  );
}
