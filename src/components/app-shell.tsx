"use client";

import { ClickFeedback } from "@/components/click-feedback";
import { NavPendingProvider } from "@/components/nav-pending";
import { NavigationProgress } from "@/components/navigation-progress";
import { PageTransition } from "@/components/page-transition";

/** Client chrome: page transitions, nav pending, click ripples. */
export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <NavPendingProvider>
      <NavigationProgress />
      <ClickFeedback />
      <PageTransition>{children}</PageTransition>
    </NavPendingProvider>
  );
}
