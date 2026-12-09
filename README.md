# Model Lab

Track AI model versions, plot accuracy / loss / latency (and any custom metrics), and celebrate improvements with confetti.

## Features

- Password-gated lab unlock (`APP_PASSWORD`)
- Per-model scoreboards and charts (line / bar / area)
- Dynamic metrics you can add or remove
- Confetti + encouragement when a run improves
- Postgres in production (`DATABASE_URL`); local PGlite fallback

## Local development

```bash
npm install
npm run dev -- -H 127.0.0.1 -p 43127
```

Open the unlock page and use the sample password `lab` when `APP_PASSWORD` is unset.

## Scripts

- `npm run dev` — development server
- `npm run build` — production build + migrate when `DATABASE_URL` is set
- `npm run start` — start production server
- `npm run lint` — ESLint

## Environment

| Variable | Purpose |
| --- | --- |
| `APP_PASSWORD` | Shared unlock password (falls back to `lab` for local/sample) |
| `DATABASE_URL` | Postgres connection (provided by app hosting when published with a database) |
