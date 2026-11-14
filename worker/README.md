# GitHub contributions worker

Cloudflare Worker that refreshes a snapshot of the configured account's public GitHub contribution calendar once a day, stores it in Workers KV, and serves it as JSON with a CORS allowlist.

## Deploy

```bash
cd worker
npx wrangler kv namespace create CONTRIBUTIONS
# put the returned id into wrangler.jsonc (replace the all-zero placeholder)
npx wrangler deploy
```

The deployed Worker lives at `https://devportfolio-contributions.rovic-rodriguez.workers.dev/` (the `WORKER_URL` constant in `src/components/GithubContributions.tsx`, trailing `/` included). Its KV namespace `devportfolio-contributions` id is `37af211ce3fa43b79892be1b626705b0`, already set in `wrangler.jsonc`.

## Daily refresh

`wrangler.jsonc` schedules `17 5 * * *`. Trigger a run locally:

```bash
cd worker
npx wrangler dev --test-scheduled
curl "http://127.0.0.1:8787/__scheduled?cron=17+5+*+*+*"
curl http://127.0.0.1:8787/
```

The endpoint returns `404` until the first successful scheduled run.

## Regenerate the committed baseline

```bash
node worker/generate-baseline.mjs
```

This writes `src/data/github-contributions.json` using the same fetch and parse path as the Worker. Commit the result with the site change.
