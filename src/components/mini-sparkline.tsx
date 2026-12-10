"use client";

import { useId } from "react";

type SparkTone = "up" | "down" | "neutral";

/** Area sparkline with soft fill, end marker, and theme-aware stroke. */
export function MiniSparkline({
  values,
  className = "h-7 w-[4.5rem]",
  tone = "neutral",
  variant = "inline",
}: {
  values: number[];
  className?: string;
  tone?: SparkTone;
  variant?: "inline" | "hero";
}) {
  const uid = useId().replace(/:/g, "");
  const gradId = `spark-fill-${uid}`;
  const glowId = `spark-glow-${uid}`;

  const stroke =
    tone === "down"
      ? "color-mix(in srgb, #fda4af 75%, var(--lab-teal))"
      : "var(--lab-teal)";
  const fillTop =
    tone === "down"
      ? "color-mix(in srgb, #fda4af 35%, transparent)"
      : "color-mix(in srgb, var(--lab-teal) 38%, transparent)";

  const w = variant === "hero" ? 140 : 72;
  const h = variant === "hero" ? 48 : 28;
  const padX = variant === "hero" ? 6 : 3;
  const padY = variant === "hero" ? 6 : 4;
  const strokeW = variant === "hero" ? 2.25 : 1.75;
  const endR = variant === "hero" ? 3.2 : 2.1;

  if (values.length < 2) {
    return (
      <svg
        viewBox={`0 0 ${w} ${h}`}
        className={className}
        aria-hidden
        fill="none"
      >
        <line
          x1={padX}
          y1={h / 2}
          x2={w - padX}
          y2={h / 2}
          stroke={stroke}
          strokeOpacity="0.22"
          strokeWidth={strokeW}
          strokeLinecap="round"
          strokeDasharray="3 5"
        />
      </svg>
    );
  }

  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const innerW = w - padX * 2;
  const innerH = h - padY * 2;

  const coords = values.map((value, index) => {
    const x = padX + (index / (values.length - 1)) * innerW;
    const y = padY + (1 - (value - min) / span) * innerH;
    return { x, y };
  });

  const linePath = smoothPath(coords);
  const last = coords[coords.length - 1];
  const areaPath = `${linePath} L ${last.x.toFixed(2)} ${(h - padY / 2).toFixed(2)} L ${coords[0].x.toFixed(2)} ${(h - padY / 2).toFixed(2)} Z`;

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      className={className}
      aria-hidden
      fill="none"
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={fillTop} />
          <stop offset="100%" stopColor="transparent" />
        </linearGradient>
        <filter id={glowId} x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation={variant === "hero" ? 1.6 : 0.9} />
        </filter>
      </defs>

      {/* faint baseline guide */}
      <line
        x1={padX}
        y1={h - padY}
        x2={w - padX}
        y2={h - padY}
        stroke={stroke}
        strokeOpacity="0.12"
        strokeWidth="1"
      />

      <path d={areaPath} fill={`url(#${gradId})`} />
      <path
        d={linePath}
        stroke={stroke}
        strokeWidth={strokeW + 2}
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.22"
        filter={`url(#${glowId})`}
      />
      <path
        d={linePath}
        stroke={stroke}
        strokeWidth={strokeW}
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.95"
      />
      <circle
        cx={last.x}
        cy={last.y}
        r={endR}
        fill="var(--lab-panel)"
        stroke={stroke}
        strokeWidth={variant === "hero" ? 2 : 1.5}
      />
      <circle cx={last.x} cy={last.y} r={endR * 0.35} fill={stroke} />
    </svg>
  );
}

function smoothPath(points: Array<{ x: number; y: number }>): string {
  if (points.length === 0) return "";
  if (points.length === 1) {
    return `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;
  }

  let d = `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i === 0 ? 0 : i - 1];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;
    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
  }
  return d;
}
