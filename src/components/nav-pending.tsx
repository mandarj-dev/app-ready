"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

type NavPendingContextValue = {
  pending: boolean;
  start: () => void;
  stop: () => void;
};

const NavPendingContext = createContext<NavPendingContextValue | null>(null);

export function NavPendingProvider({ children }: { children: ReactNode }) {
  const [pending, setPending] = useState(false);
  const start = useCallback(() => setPending(true), []);
  const stop = useCallback(() => setPending(false), []);
  const value = useMemo(
    () => ({ pending, start, stop }),
    [pending, start, stop],
  );

  return (
    <NavPendingContext.Provider value={value}>
      {children}
    </NavPendingContext.Provider>
  );
}

export function useNavPending(): NavPendingContextValue {
  const ctx = useContext(NavPendingContext);
  if (!ctx) {
    return {
      pending: false,
      start: () => {},
      stop: () => {},
    };
  }
  return ctx;
}
