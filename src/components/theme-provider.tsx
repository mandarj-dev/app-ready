"use client";

import { useEffect } from "react";
import { ThemeProvider as NextThemesProvider, useTheme } from "next-themes";
import {
  COLOR_THEME_IDS,
  DEFAULT_THEME,
  isThemeId,
  type ThemeId,
} from "@/lib/themes";
import { writeThemeCookie } from "@/lib/theme-cookie";

function ThemeCookieSync() {
  const { theme, resolvedTheme } = useTheme();

  useEffect(() => {
    const active = theme ?? resolvedTheme;
    if (isThemeId(active)) {
      writeThemeCookie(active);
    }
  }, [theme, resolvedTheme]);

  return null;
}

export function ThemeProvider({
  children,
  defaultTheme = DEFAULT_THEME,
}: {
  children: React.ReactNode;
  defaultTheme?: ThemeId;
}) {
  return (
    <NextThemesProvider
      attribute="data-theme"
      defaultTheme={defaultTheme}
      enableSystem={false}
      themes={[...COLOR_THEME_IDS]}
      disableTransitionOnChange={false}
      storageKey="model-lab-theme"
    >
      <ThemeCookieSync />
      {children}
    </NextThemesProvider>
  );
}
