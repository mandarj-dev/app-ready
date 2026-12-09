"use client";

import { useMemo } from "react";

/**
 * Filled quarter-circle pixel discs in the top-left and bottom-right corners.
 * Motion lives in globals.css (.hr-*); each pixel carries four CSS vars.
 */

const RADIUS = 240;
const PITCH = 11;
const SIZE = 7;

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Pixel = { x: number; y: number; d: string; o: string; u: string; j: string };

function buildPixels(): Pixel[] {
  const rand = mulberry32(20261130);
  const n = Math.ceil(RADIUS / PITCH) + 1;
  const pixels: Pixel[] = [];
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      const cx = c * PITCH + SIZE / 2;
      const cy = r * PITCH + SIZE / 2;
      const dist = Math.hypot(cx, cy);
      if (dist > RADIUS) continue;
      const d = dist / RADIUS;
      const o = Math.min(0.95, Math.max(0.5, 0.92 - 0.2 * d + (rand() - 0.5) * 0.04));
      pixels.push({
        x: cx - SIZE / 2,
        y: cy - SIZE / 2,
        d: d.toFixed(3),
        o: o.toFixed(2),
        u: (Math.atan2(cy, cx) / (Math.PI / 2)).toFixed(3),
        j: rand().toFixed(3),
      });
    }
  }
  return pixels;
}

function Disc({ pixels, box }: { pixels: Pixel[]; box: number }) {
  return (
    <svg
      className="hr-svg"
      viewBox={`0 0 ${box} ${box}`}
      width={box}
      height={box}
      aria-hidden
      focusable="false"
    >
      {pixels.map((p, i) => (
        <rect
          key={i}
          x={p.x}
          y={p.y}
          width={SIZE}
          height={SIZE}
          rx="1"
          className="hr-px"
          style={
            {
              "--d": p.d,
              "--o": p.o,
              "--u": p.u,
              "--j": p.j,
            } as React.CSSProperties
          }
        />
      ))}
    </svg>
  );
}

export function HalftoneRimDiscs() {
  const pixels = useMemo(buildPixels, []);
  const box = RADIUS + SIZE;
  return (
    <div
      className="hr-root"
      style={{ "--hr-box": `${box}px`, "--hr-color": "#2dd4bf" } as React.CSSProperties}
      aria-hidden
    >
      <div className="hr-corner hr-corner--tl">
        <Disc pixels={pixels} box={box} />
      </div>
      <div className="hr-corner hr-corner--br">
        <Disc pixels={pixels} box={box} />
      </div>
    </div>
  );
}
