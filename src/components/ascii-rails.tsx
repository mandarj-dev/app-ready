"use client";

import { useEffect, useRef } from "react";

/** Path + timing from light-rails v13 export. */
const RAIL_PATH: Array<[number, number]> = [
  [0.06, 0.85],
  [0.34, 0.22],
  [0.66, 0.78],
  [0.95, 0.15],
];
const PERIOD_S = 7.44;
const RAIL_OFFSETS = [-0.12, 0, 0.12];
const RAIL_DELAY = 0.137;
const TAIL = 0.3;
const CELL_W = 11;
const CELL_H = 13;
const FPS = 24;
const SAMPLES = 160;
const GLYPHS = ["o", "+", "|", "o", "+"];

type Pt = { x: number; y: number };
type Cell = { rail: number; dist: number; s: number; hash: number };
type Rgb = [number, number, number];

function catmull(points: Pt[], samples: number): Pt[] {
  const out: Pt[] = [];
  const n = points.length;
  for (let i = 0; i <= samples; i++) {
    const t = (i / samples) * (n - 1);
    const seg = Math.min(n - 2, Math.floor(t));
    const u = t - seg;
    const p0 = points[Math.max(0, seg - 1)];
    const p1 = points[seg];
    const p2 = points[seg + 1];
    const p3 = points[Math.min(n - 1, seg + 2)];
    const u2 = u * u;
    const u3 = u2 * u;
    const f = (a: number, b: number, c: number, d: number) =>
      0.5 *
      (2 * b +
        (-a + c) * u +
        (2 * a - 5 * b + 4 * c - d) * u2 +
        (-a + 3 * b - 3 * c + d) * u3);
    out.push({ x: f(p0.x, p1.x, p2.x, p3.x), y: f(p0.y, p1.y, p2.y, p3.y) });
  }
  return out;
}

function offsetPath(path: Pt[], offset: number): Pt[] {
  return path.map((p, i) => {
    const a = path[Math.max(0, i - 1)];
    const b = path[Math.min(path.length - 1, i + 1)];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len = Math.hypot(dx, dy) || 1;
    return { x: p.x + (-dy / len) * offset, y: p.y + (dx / len) * offset };
  });
}

function hash2(x: number, y: number): number {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
}

function valueNoise(x: number, y: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const a = hash2(xi, yi);
  const b = hash2(xi + 1, yi);
  const c = hash2(xi, yi + 1);
  const d = hash2(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

function fbm(x: number, y: number): number {
  return (
    valueNoise(x, y) * 0.6 +
    valueNoise(x * 2.1 + 5.2, y * 2.1 + 1.3) * 0.28 +
    valueNoise(x * 4.3 + 9.1, y * 4.3 + 3.7) * 0.12
  );
}

function parseColor(value: string, fallback: Rgb): Rgb {
  const v = value.trim();
  const hex = v.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (hex) {
    const h =
      hex[1].length === 3
        ? hex[1].split("").map((c) => c + c).join("")
        : hex[1];
    return [
      parseInt(h.slice(0, 2), 16),
      parseInt(h.slice(2, 4), 16),
      parseInt(h.slice(4, 6), 16),
    ];
  }
  const rgb = v.match(/rgba?\(([^)]+)\)/i);
  if (rgb) {
    const [r, g, b] = rgb[1].split(",").map((n) => parseFloat(n));
    if ([r, g, b].every((n) => !Number.isNaN(n))) return [r, g, b];
  }
  return fallback;
}

function mix(a: Rgb, b: Rgb, t: number): string {
  const c = a.map((v, i) => Math.round(v + (b[i] - v) * t));
  return `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
}

/** Tone ladder derived from the active theme. */
function readPalette() {
  const css = getComputedStyle(document.documentElement);
  const accent = parseColor(css.getPropertyValue("--lab-teal"), [45, 212, 191]);
  const second = parseColor(css.getPropertyValue("--lab-amber"), [251, 191, 36]);
  const ink = parseColor(css.getPropertyValue("--lab-ink"), [230, 237, 243]);
  const bg = parseColor(css.getPropertyValue("--background"), [10, 14, 20]);
  return {
    rain: mix(bg, accent, 0.4),
    edge: mix(bg, accent, 0.6),
    mid: mix(bg, accent, 0.95),
    light: mix(accent, ink, 0.45),
    fill: mix(bg, second, 0.7),
    onFill: mix(bg, second, 0.08),
  };
}

/**
 * Fixed glyph field (o + |) anchored to a screen corner: noise blobs swell
 * along the rails, brightest cells invert to solid fills, and quiet cells
 * carry falling rain ticks. Recolors from theme CSS variables.
 */
export function AsciiRails({
  corner = "bottom-right",
}: {
  corner?: "bottom-right" | "top-left";
}) {
  const mirrored = corner === "top-left";
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let palette = readPalette();
    let cols = 0;
    let rows = 0;
    let cells: Cell[] = [];
    let rain: Array<{ speed: number; phase: number; len: number }> = [];
    let frame = 0;
    let last = 0;
    let visible = document.visibilityState === "visible";
    const start = performance.now();
    const seed = mirrored ? 37.4 : 0;

    const layout = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.floor(rect.width / CELL_W);
      rows = Math.floor(rect.height / CELL_H);

      const aspect = rect.width / rect.height || 1;
      const base = catmull(
        RAIL_PATH.map(([x, y]) =>
          mirrored ? { x: (1 - x) * aspect, y: 1 - y } : { x: x * aspect, y },
        ),
        SAMPLES,
      );
      const rails = RAIL_OFFSETS.map((o) => offsetPath(base, o));

      cells = [];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const px = ((c + 0.5) / cols) * aspect;
          const py = (r + 0.5) / rows;
          let best = { rail: 0, dist: Infinity, s: 0 };
          rails.forEach((rail, ri) => {
            for (let i = 0; i < rail.length; i++) {
              const d = Math.hypot(rail[i].x - px, rail[i].y - py);
              if (d < best.dist) best = { rail: ri, dist: d, s: i / SAMPLES };
            }
          });
          cells.push({ ...best, hash: hash2(c, r) });
        }
      }

      rain = Array.from({ length: cols }, (_, c) => ({
        speed: 4 + hash2(c, 7) * 8,
        phase: hash2(c, 13) * 100,
        len: 2 + Math.floor(hash2(c, 21) * 5),
      }));
    };

    const draw = (now: number) => {
      const t = media.matches ? 0 : (now - start) / 1000;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.font = `600 ${CELL_H - 2}px ui-monospace, SFMono-Regular, Menlo, monospace`;
      ctx.textBaseline = "middle";
      ctx.textAlign = "center";

      const heads = RAIL_OFFSETS.map(
        (_, i) => ((t / PERIOD_S + i * RAIL_DELAY) % 1) * (1 + TAIL),
      );

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const cell = cells[r * cols + c];
          const x = c * CELL_W;
          const y = r * CELL_H;
          const cx = x + CELL_W / 2;
          const cy = y + CELL_H / 2;

          const band = Math.exp(-((cell.dist / 0.2) ** 2));
          const noise = fbm(
            c * 0.085 + t * 0.05 + seed,
            r * 0.11 - t * 0.035 + seed,
          );
          let streak = 0;
          const behind = heads[cell.rail] - cell.s;
          if (behind >= 0 && behind < TAIL) streak = (1 - behind / TAIL) ** 2;

          const v =
            band * 0.45 + (noise - 0.5) * 1.6 - 0.02 + streak * band * 0.25;
          const glyph = GLYPHS[Math.floor(cell.hash * GLYPHS.length)];

          if (v >= 0.72) {
            ctx.fillStyle = palette.fill;
            ctx.fillRect(x, y, CELL_W, CELL_H);
            ctx.fillStyle = palette.onFill;
            ctx.fillText(glyph, cx, cy);
          } else if (v >= 0.54) {
            ctx.fillStyle = palette.light;
            ctx.fillText(glyph, cx, cy);
          } else if (v >= 0.34) {
            ctx.fillStyle = palette.mid;
            ctx.fillText(glyph, cx, cy);
          } else if (v >= 0.24) {
            ctx.fillStyle = palette.edge;
            ctx.fillText(cell.hash > 0.5 ? "|" : glyph, cx, cy);
          } else {
            const drop = rain[c];
            const head = (t * drop.speed + drop.phase) % (rows + 12);
            const k = head - r;
            if (k >= 0 && k < drop.len && cell.hash > 0.35) {
              ctx.fillStyle = palette.rain;
              ctx.fillText("|", cx, cy);
            }
          }
        }
      }
    };

    const loop = (now: number) => {
      if (now - last >= 1000 / FPS) {
        last = now;
        draw(now);
      }
      if (visible && !media.matches) frame = requestAnimationFrame(loop);
    };

    const restart = () => {
      cancelAnimationFrame(frame);
      draw(performance.now());
      if (visible && !media.matches) frame = requestAnimationFrame(loop);
    };

    const onResize = () => {
      layout();
      restart();
    };
    const onVisibility = () => {
      visible = document.visibilityState === "visible";
      restart();
    };
    const themeObserver = new MutationObserver(() => {
      palette = readPalette();
      restart();
    });

    layout();
    restart();
    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVisibility);
    media.addEventListener("change", restart);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme", "class", "style"],
    });

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
      media.removeEventListener("change", restart);
      themeObserver.disconnect();
    };
  }, [mirrored]);

  return (
    <canvas
      ref={canvasRef}
      className={`theme-atmosphere__ascii theme-atmosphere__ascii--${corner}`}
      aria-hidden
    />
  );
}
