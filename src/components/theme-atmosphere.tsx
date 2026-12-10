import { AsciiRails } from "@/components/ascii-rails";

/**
 * Soft ambient wash + grain per data-theme. CSS-driven so themes stay unique
 * without harsh flat fills.
 */
export function ThemeAtmosphere() {
  return (
    <div className="theme-atmosphere" aria-hidden>
      <div className="theme-atmosphere__wash" />
      <div className="theme-atmosphere__glow theme-atmosphere__glow--a" />
      <div className="theme-atmosphere__glow theme-atmosphere__glow--b" />
      <div className="theme-atmosphere__grain" />
      <div className="theme-atmosphere__vignette" />
      <AsciiRails corner="top-left" />
      <AsciiRails corner="bottom-right" />
    </div>
  );
}
