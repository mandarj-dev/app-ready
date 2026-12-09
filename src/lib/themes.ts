export const COLOR_THEMES = [
  {
    id: "ops",
    label: "Ops",
    blurb: "Dark teal command desk",
    swatch: "#2dd4bf",
  },
  {
    id: "light",
    label: "Light",
    blurb: "Daylight ops surface",
    swatch: "#0f766e",
  },
  {
    id: "spring",
    label: "Spring",
    blurb: "Fresh greens & blossom",
    swatch: "#4ade80",
  },
  {
    id: "summer",
    label: "Summer",
    blurb: "Warm gold & sky",
    swatch: "#f59e0b",
  },
  {
    id: "autumn",
    label: "Autumn",
    blurb: "Amber leaves & ember",
    swatch: "#ea580c",
  },
  {
    id: "winter",
    label: "Winter",
    blurb: "Ice blue & frost",
    swatch: "#38bdf8",
  },
  {
    id: "midnight",
    label: "Midnight",
    blurb: "Indigo deep night",
    swatch: "#818cf8",
  },
  {
    id: "rose",
    label: "Rose",
    blurb: "Soft coral accent",
    swatch: "#fb7185",
  },
] as const;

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

export function isDarkColorTheme(theme: string | undefined): boolean {
  return theme !== "light";
}
