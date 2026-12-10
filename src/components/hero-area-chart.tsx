"use client";

import { useId } from "react";

/**
 * Bleeds into the card's lower-right corner: gradient area that fades to
 * transparent at the bottom and left edges, endpoint dot, faint best-ever tick.
 */
export function HeroAreaChart({ values }: { values: number[] }) {
  const uid = useId().replace(/:/g, "");
  if (values.length < 2) return null;

  const W = 300;
  const H = 120;
  const padTop = 14;
  const padBottom = 6;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const lo = min - (max - min) * 0.35;
  const span = max - lo || 1;

  const pts = values.map((v, i) => ({
    x: (i / (values.length - 1)) * (W - 12),
    y: padTop + (1 - (v - lo) / span) * (H - padTop - padBottom),
  }));

  let line = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    line += ` C ${p1.x + (p2.x - p0.x) / 6} ${p1.y + (p2.y - p0.y) / 6}, ${
      p2.x - (p3.x - p1.x) / 6
    } ${p2.y - (p3.y - p1.y) / 6}, ${p2.x} ${p2.y}`;
  }
  const area = `${line} L ${pts[pts.length - 1].x} ${H} L 0 ${H} Z`;
  const last = pts[pts.length - 1];
  const bestY = padTop + (1 - (max - lo) / span) * (H - padTop - padBottom);

  const fill = `hac-fill-${uid}`;
  const fade = `hac-fade-${uid}`;
  const mask = `hac-mask-${uid}`;

  return (
    <div
      className="pointer-events-none absolute bottom-0 right-0 h-[72%] w-[56%]"
      aria-hidden
    >
      <svg
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full overflow-visible"
      >
        <defs>
          <linearGradient id={fill} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--lab-teal)" stopOpacity="0.28" />
            <stop offset="100%" stopColor="var(--lab-teal)" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={fade} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="white" stopOpacity="0" />
            <stop offset="30%" stopColor="white" stopOpacity="1" />
          </linearGradient>
          <mask id={mask}>
            <rect width={W} height={H} fill={`url(#${fade})`} />
          </mask>
        </defs>
        <g mask={`url(#${mask})`}>
          <line
            x1="0"
            y1={bestY}
            x2={W}
            y2={bestY}
            stroke="var(--lab-teal)"
            strokeOpacity="0.28"
            strokeDasharray="3 5"
            vectorEffect="non-scaling-stroke"
          />
          <path d={area} fill={`url(#${fill})`} />
          <path
            d={line}
            fill="none"
            stroke="var(--lab-teal)"
            strokeWidth="2"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        </g>
      </svg>
      <span
        className="absolute right-3 text-[10px] font-medium uppercase tracking-[0.08em] text-[color-mix(in_srgb,var(--lab-teal)_70%,transparent)]"
        style={{ top: `calc(${(bestY / H) * 100}% - 14px)` }}
      >
        best {max.toFixed(1)}
      </span>
      <span
        className="absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[var(--lab-teal)] bg-[var(--lab-panel)]"
        style={{
          left: `${(last.x / W) * 100}%`,
          top: `${(last.y / H) * 100}%`,
        }}
      />
    </div>
  );
}
