# Model Lab — Design Spec

**Date:** 2026-12-09  
**Project:** `model-lab`  
**Status:** Approved for implementation planning

## Goal

A fun, interactive web app to track AI model versions and evaluation results. Each model has its own scoreboard and chart. Logging an improved run celebrates with confetti and encouragement. Hosted on Vercel with a Neon Postgres database. Protected by a simple shared password.

## Product decisions

| Decision | Choice |
| --- | --- |
| Metrics style | Accuracy-style numeric scores; fields are dynamic |
| Starter metrics | Accuracy (%), Loss, Latency (ms) |
| Charts | Per-model graph with dropdown to switch type (line / bar / area) |
| Access | Shared password gate (`APP_PASSWORD`) |
| Visual vibe | Mix of playful lab dashboard + arcade scoreboard |
| Celebrations | Confetti + encouragement when progress is positive |

## Architecture

- **App:** Next.js App Router, deployed on Vercel
- **DB:** Neon Postgres via Vercel integration
- **ORM:** Drizzle
- **Charts:** Recharts (line / bar / area), switched client-side
- **Motion:** Framer Motion for springs / score bumps
- **Celebration:** `canvas-confetti` + rotating encouragement copy
- **Auth:** Middleware password gate; signed cookie session after unlock (no multi-user accounts in v1)

```text
Browser
  → Middleware (password cookie?)
  → App pages (home, model detail)
  → Server Actions / Route Handlers
  → Drizzle → Neon Postgres
```

## Data model

### `models`
- `id` (uuid)
- `name` (text, required)
- `accent` (text — color or emoji key for card personality)
- `created_at`

### `metric_definitions`
- `id` (uuid)
- `model_id` (fk → models, cascade delete)
- `key` (slug, unique per model — e.g. `accuracy`)
- `label` (e.g. `Accuracy`)
- `unit` (e.g. `%`, `ms`, or empty)
- `higher_is_better` (boolean — accuracy true; loss/latency false)
- `sort_order` (int)
- On model create, seed Accuracy / Loss / Latency

### `runs`
- `id` (uuid)
- `model_id` (fk → models, cascade delete)
- `version_label` (text — e.g. `v0.3`)
- `notes` (text, optional)
- `recorded_at` (timestamptz, default now)

### `run_metrics`
- `id` (uuid)
- `run_id` (fk → runs, cascade delete)
- `metric_key` (text — matches `metric_definitions.key`)
- `value` (double precision)
- Unique `(run_id, metric_key)`

Dynamic metrics: adding a definition only affects future forms; existing runs keep whatever keys they stored. Charts plot only metrics that have values across runs (missing points skipped or shown as gaps).

## Screens

1. **Unlock** — password form, playful copy, sets session cookie
2. **Home / Models** — model cards with latest primary score + trend chip; create model
3. **Model detail**
   - Arcade-style big stats (latest values + best-so-far where useful)
   - Chart with type dropdown (line / bar / area); X = version / run order; series = selected metrics
   - Run history list
   - “Log result” form (version, metric inputs, notes)
   - Manage metrics (add / remove definitions)
4. Optional light empty states with encouragement to log the first run

## Interactions

### Logging a run
1. User submits version + metric values
2. Server validates and inserts `runs` + `run_metrics`
3. Client compares new values to previous run (and/or best) using `higher_is_better`
4. If any tracked metric improved → confetti + random encouragement line + scoreboard bump
5. If flat or worse → calm “Saved” toast only

### Encouragement examples
- “New high score”
- “Model leveled up”
- “Cleaner loss — nice”
- “Latency drop unlocked”
- “Lab notes: progress confirmed”

### Chart switching
Dropdown updates chart type immediately; data unchanged. Default: line.

### Trends on home cards
Compare latest run vs previous run on the model’s primary metric (Accuracy by default if present).

## Error handling

- Invalid password → inline error, no cookie
- Missing required fields / non-numeric metrics → form validation errors
- DB failures → user-facing “Couldn’t save — try again” toast; log server-side
- Delete model / metric → confirm; cascade deletes runs as defined above
- Removing a metric definition does not rewrite historical `run_metrics` (orphaned keys simply stop appearing in the form)

## Out of scope (v1)

- Multi-user accounts / OAuth / roles
- API ingest from training pipelines
- Training the model itself
- Comparing multiple models on one chart
- Mobile-native apps

## Success criteria

- Create multiple models, each with its own graph
- Log versioned results with Accuracy / Loss / Latency
- Switch chart types via dropdown
- Add/remove metric fields without code changes
- Positive progress triggers confetti + encouragement
- App is password-gated and live on Vercel with Neon
