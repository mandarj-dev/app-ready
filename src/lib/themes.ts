export const COLOR_THEMES = [
  {
    id: "ops",
    label: "Ops",
    blurb: "Calm teal command desk",
    swatch: "#5eead4",
    icon: "gauge",
  },
  {
    id: "light",
    label: "Light",
    blurb: "Soft daylight surface",
    swatch: "#0d9488",
    icon: "sun",
  },
  {
    id: "spring",
    label: "Spring",
    blurb: "Misty greens & blossom",
    swatch: "#86efac",
    icon: "flower",
  },
  {
    id: "summer",
    label: "Summer",
    blurb: "Warm sand & sky haze",
    swatch: "#fbbf24",
    icon: "sun-haze",
  },
  {
    id: "autumn",
    label: "Autumn",
    blurb: "Soft ember & parchment",
    swatch: "#fdba74",
    icon: "leaf",
  },
  {
    id: "winter",
    label: "Winter",
    blurb: "Cool frost glass",
    swatch: "#7dd3fc",
    icon: "snowflake",
  },
  {
    id: "midnight",
    label: "Midnight",
    blurb: "Quiet indigo night",
    swatch: "#a5b4fc",
    icon: "moon",
  },
  {
    id: "rose",
    label: "Rose",
    blurb: "Dusty coral dusk",
    swatch: "#fda4af",
    icon: "heart",
  },
] as const;

export type ThemeIconId = (typeof COLOR_THEMES)[number]["icon"];

export type ColorThemeId = (typeof COLOR_THEMES)[number]["id"];

export const COLOR_THEME_IDS = COLOR_THEMES.map((t) => t.id);

/** Seasonal / holiday particle effects from nextjs-seasonal-plugin */
export const SEASONAL_EFFECTS = [
  { id: "off", label: "Off", theme: null },
  { id: "auto", label: "Auto season", theme: null },
  { id: "spring", label: "Spring petals", theme: "spring" as const },
  { id: "summer", label: "Summer sun", theme: "summer" as const },
  { id: "autumn", label: "Autumn leaves", theme: "autumn" as const },
  { id: "winter", label: "Winter snow", theme: "winter" as const },
  { id: "christmas", label: "Christmas", theme: "christmas" as const },
  { id: "halloween", label: "Halloween", theme: "halloween" as const },
  { id: "diwali", label: "Diwali", theme: "diwali" as const },
  { id: "newyear", label: "New Year", theme: "newyear" as const },
] as const;

export type SeasonalEffectId = (typeof SEASONAL_EFFECTS)[number]["id"];

export const SEASONAL_STORAGE_KEY = "model-lab-seasonal-fx";

/** Color theme → matching particle FX (linked FAB control). */
export const THEME_SEASONAL_LINK: Record<ColorThemeId, SeasonalEffectId> = {
  ops: "off",
  light: "off",
  spring: "spring",
  summer: "summer",
  autumn: "autumn",
  winter: "winter",
  midnight: "off",
  rose: "off",
};

/** Gentler FX presets per linked season theme. */
export const SEASONAL_FX_PRESET: Record<
  SeasonalEffectId,
  { intensity: number; particleCount: number; opacity: number }
> = {
  off: { intensity: 0, particleCount: 0, opacity: 0 },
  auto: { intensity: 18, particleCount: 16, opacity: 0.28 },
  spring: { intensity: 20, particleCount: 18, opacity: 0.32 },
  summer: { intensity: 16, particleCount: 14, opacity: 0.26 },
  autumn: { intensity: 22, particleCount: 16, opacity: 0.3 },
  winter: { intensity: 18, particleCount: 20, opacity: 0.28 },
  christmas: { intensity: 16, particleCount: 14, opacity: 0.26 },
  halloween: { intensity: 18, particleCount: 14, opacity: 0.28 },
  diwali: { intensity: 16, particleCount: 12, opacity: 0.26 },
  newyear: { intensity: 18, particleCount: 16, opacity: 0.28 },
};

export function isDarkColorTheme(theme: string | undefined): boolean {
  return theme !== "light";
}
