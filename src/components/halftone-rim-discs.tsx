/**
 * Sparse teal rim discs — CSS pattern + mask only (no per-pixel DOM).
 * Motion is a slow opacity breathe on the two corners.
 */
export function HalftoneRimDiscs() {
  return (
    <div className="hr-root" aria-hidden>
      <div className="hr-corner hr-corner--tl" />
      <div className="hr-corner hr-corner--br" />
    </div>
  );
}
