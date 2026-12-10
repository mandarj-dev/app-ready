import {
  THEME_COOKIE,
  isThemeId,
  type ThemeId,
} from "@/lib/themes";

/** Client-side preference cookie (not HttpOnly — theme is not sensitive). */
export function writeThemeCookie(themeId: ThemeId): void {
  if (typeof document === "undefined") return;
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${THEME_COOKIE}=${themeId}; Path=/; Max-Age=31536000; SameSite=Lax${secure}`;
}

export function readThemeCookieFromDocument(): ThemeId | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie
    .split("; ")
    .find((row) => row.startsWith(`${THEME_COOKIE}=`));
  if (!match) return null;
  const value = match.split("=")[1];
  return isThemeId(value) ? value : null;
}
