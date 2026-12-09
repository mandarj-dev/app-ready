# Model Lab UI/UX v3 Design

## Goal

Upgrade Model Lab into a breathable dark ops desk for **shipment timing** tracking: richer charts, spreadsheet-grade table, right drawer form, motion, and HalftoneRimDiscs backdrop.

## Stack

- Charts: Apache ECharts via `echarts` + `echarts-for-react`
- Table: TanStack Table (`@tanstack/react-table`)
- Motion: Framer Motion + CSS (HalftoneRimDiscs)
- UI: existing shadcn + dark ops tokens

## Default metrics

| key | label | unit | higher_is_better |
| --- | --- | --- | --- |
| shipment_volume | Shipment Volume | | true |
| early_pct | Early % | % | true |
| early_count | Early Count | | true |
| late_pct | Late % | % | false |
| late_count | Late Count | | false |
| match_pct | Match % | % | true |
| match_count | Match Count | | true |
| early_1d_pct | Early by 1 day % | % | true |
| early_1d_count | Early by 1 day count | | true |
| late_1d_pct | Late by 1 day % | % | false |
| late_1d_count | Late by 1 day count | | false |
| within_1d_pct | Within 1 day % | % | true |
| within_1d_count | Within 1 day count | | true |

Version stays `runs.version_label` (not a metric).

## Surfaces (ship order)

1. **Model detail** — ECharts board (line, area, bar, composed, radar, scatter, heatmap) + TanStack history table + right drawer add/edit form + scoreboard + motion
2. **Home** — KPIs/inventory use Match % as headline; create flow unchanged
3. **Unlock / first-run** — clearer empty guidance

## Background

Replace static `PixelBg` with HalftoneRimDiscs (uploaded reference), teal-tinted, fixed, non-interactive, `prefers-reduced-motion` respected.

## Motion & affordances

- Staggered page/card enter; drawer slide; chart series animate; save feedback
- `cursor: pointer` on clickable controls; `not-allowed` when disabled; `text` on inputs; focus-visible teal rings

## Out of scope

Auth rewrite, light theme, new entities beyond models/runs/metrics.
