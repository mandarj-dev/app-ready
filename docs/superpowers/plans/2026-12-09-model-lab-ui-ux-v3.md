# Model Lab UI/UX v3 Implementation Plan

> **For agentic workers:** Implement task-by-task. Steps use checkbox syntax.

**Goal:** Ship shipment-metrics ops desk with ECharts, TanStack table, right drawer, HalftoneRimDiscs, motion, then deploy to Vercel.

**Architecture:** Keep Next.js App Router + Postgres metrics model; swap chart/table libraries; drawer for run create/edit; detail-first then home/unlock polish.

**Tech Stack:** Next.js 16, ECharts, TanStack Table, Framer Motion, shadcn, Tailwind

## Global Constraints

- No hardcoded APP_PASSWORD
- Sec-Fetch-Site CSRF rules unchanged
- Dark ops palette + teal accent
- Prefer reduced-motion support

---

### Task 1: Spec + deps + metric pack

- [ ] Commit design doc
- [ ] Install `echarts`, `echarts-for-react`, `@tanstack/react-table`
- [ ] Replace `DEFAULT_METRICS` + demo seed + card headline (`match_pct`)

### Task 2: Halftone background + cursors

- [ ] Port HalftoneRimDiscs jsx/css; wire in layout; remove old PixelBg
- [ ] Global cursor/focus affordance CSS

### Task 3: ECharts board

- [ ] Replace ProgressChart with ECharts multi-type board

### Task 4: TanStack table + right drawer form

- [ ] Rebuild version history with TanStack Table
- [ ] Add Sheet/Drawer for add/edit run form with all shipment fields

### Task 5: Motion + home/unlock polish

- [ ] Enter animations; drawer motion; home KPI copy
- [ ] Verify locally; commit; deploy Vercel production
