/**
 * Theme registry — single source of truth for labels, FX metadata, and IDs.
 * Palette colors stay in globals.css under [data-theme="…"] so existing
 * --lab-* tokens remain the visual source of truth.
 */

export type ThemeId =
  | "ops"
  | "light"
  | "spring"
  | "summer"
  | "autumn"
  | "winter"
  | "midnight"
  | "rose";

export type ThemeFx = "none" | "petals" | "sunlight" | "leaves" | "snow";

export type ThemeFxIntensity = "none" | "subtle" | "normal";

export type ThemeIconId =
  | "gauge"
  | "sun"
  | "flower"
  | "sun-haze"
  | "leaf"
  | "snowflake"
  | "moon"
  | "heart";

export type ThemeEffects = {
  enabled: boolean;
  type: ThemeFx;
  intensity: ThemeFxIntensity;
};

export type ThemeDefinition = {
  id: ThemeId;
  label: string;
  blurb: string;
  swatch: string;
  icon: ThemeIconId;
  effects: ThemeEffects;
};

export const DEFAULT_THEME: ThemeId = "ops";
export const THEME_COOKIE = "model-lab-theme";

export const themes: Record<ThemeId, ThemeDefinition> = {
  ops: {
    id: "ops",
    label: "Ops",
    blurb: "Calm teal command desk",
    swatch: "#5eead4",
    icon: "gauge",
    effects: { enabled: false, type: "none", intensity: "none" },
  },
  light: {
    id: "light",
    label: "Light",
    blurb: "Soft daylight surface",
    swatch: "#0d9488",
    icon: "sun",
    effects: { enabled: false, type: "none", intensity: "none" },
  },
  spring: {
    id: "spring",
    label: "Spring",
    blurb: "Misty greens & blossom",
    swatch: "#86efac",
    icon: "flower",
    effects: { enabled: true, type: "petals", intensity: "subtle" },
  },
  summer: {
    id: "summer",
    label: "Summer",
    blurb: "Warm sand & sky haze",
    swatch: "#fbbf24",
    icon: "sun-haze",
    effects: { enabled: true, type: "sunlight", intensity: "subtle" },
  },
  autumn: {
    id: "autumn",
    label: "Autumn",
    blurb: "Soft ember & parchment",
    swatch: "#fdba74",
    icon: "leaf",
    effects: { enabled: true, type: "leaves", intensity: "subtle" },
  },
  winter: {
    id: "winter",
    label: "Winter",
    blurb: "Cool frost glass",
    swatch: "#7dd3fc",
    icon: "snowflake",
    effects: { enabled: true, type: "snow", intensity: "subtle" },
  },
  midnight: {
    id: "midnight",
    label: "Midnight",
    blurb: "Quiet indigo night",
    swatch: "#a5b4fc",
    icon: "moon",
    effects: { enabled: false, type: "none", intensity: "none" },
  },
  rose: {
    id: "rose",
    label: "Rose",
    blurb: "Dusty coral dusk",
    swatch: "#fda4af",
    icon: "heart",
    effects: { enabled: false, type: "none", intensity: "none" },
  },
};

/** Stable FAB order */
export const COLOR_THEMES: ThemeDefinition[] = [
  themes.ops,
  themes.light,
  themes.spring,
  themes.summer,
  themes.autumn,
  themes.winter,
  themes.midnight,
  themes.rose,
];

export type ColorThemeId = ThemeId;

export const COLOR_THEME_IDS = COLOR_THEMES.map((t) => t.id);

export function isThemeId(value: string | undefined | null): value is ThemeId {
  return Boolean(value && Object.prototype.hasOwnProperty.call(themes, value));
}

export function resolveTheme(value: string | undefined | null): ThemeId {
  return isThemeId(value) ? value : DEFAULT_THEME;
}

export function themeHasFx(themeId: ThemeId): boolean {
  return themes[themeId].effects.enabled;
}

export function isDarkColorTheme(theme: string | undefined): boolean {
  return theme !== "light";
}
