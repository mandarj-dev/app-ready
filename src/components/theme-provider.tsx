"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";
import { COLOR_THEME_IDS } from "@/lib/themes";

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <NextThemesProvider
      attribute="data-theme"
      defaultTheme="ops"
      enableSystem={false}
      themes={[...COLOR_THEME_IDS]}
      disableTransitionOnChange={false}
    >
      {children}
    </NextThemesProvider>
  );
}
