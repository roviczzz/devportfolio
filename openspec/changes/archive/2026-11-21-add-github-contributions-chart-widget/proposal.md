# Proposal

## Why

The landing page's hero widget column shows personality and interactivity, but nothing signals ongoing engineering activity. A GitHub contributions heatmap is a compact, recognizable way to show consistency over time. The site is a static GitLab Pages build, so the data must be refreshed outside the site without introducing a token or a client-side dependency on GitHub.

## What Changes

- Add a `github` widget type that renders a 280x190 contributions card in the existing hero widget stack: the last 26 weeks of activity, the displayed-period contribution total, current streak, best day, active-day percentage, and a legend.
- Style the card with the project's existing Kanagawa tokens (dark `#1e2025` card, `--kw-fuji-white` / `--kw-fuji-gray` text, `--kw-spring-green` levels, JetBrains Mono labels) rather than GitHub's palette.
- Add a Cloudflare Worker with a daily cron trigger that fetches the account's public contributions page on github.com, normalizes it to `{ username, days: [{ date, count, level }] }`, verifies the parse, and stores it in Workers KV.
- Expose the snapshot from the Worker as JSON over HTTPS with a CORS allowlist, so the GitLab Pages site can refresh it without a rebuild.
- Commit a baseline snapshot to the repo. The widget renders it immediately, then replaces it with the Worker response when available; a Worker outage never blanks the card.
- Add pure helpers and tests for period slicing, totals, streak, best day, and active-day percentage, plus baseline/Worker payload validation.
- Wire the type into the public page and the admin widget preview. No username field: the account is fixed in the Worker configuration.
- No database migration and no breaking changes.

## Capabilities

### New Capabilities

- `github-contributions`: owns the GitHub contribution snapshot pipeline (daily Worker refresh, public JSON) and the landing-page widget's rendering, period selection, freshness, and offline fallback behavior.

### Modified Capabilities

None. `widget-performance` covers animation and timer lifecycle; this widget is static and introduces no timers. `landing-page-layout` covers project entry spacing; adding one optional widget card does not change its requirements.

## Impact

- **New code**: `worker/` (scheduled handler, parser, `wrangler` configuration), `src/components/GithubContributions.tsx`, `src/utils/githubContributions.ts`, `src/utils/githubContributions.test.ts`, `src/data/github-contributions.json` (generated baseline).
- **Edited code**: `src/pages/Home.tsx` (type dispatch and card class), `src/pages/admin/AdminWidgets.tsx` (type option and preview), `src/styles/App.css` (card, grid, legend, stats), `tsconfig.app.json` (`resolveJsonModule`).
- **External services**: GitHub's public profile contributions page (unauthenticated), Cloudflare Workers and KV (free tier), GitLab Pages (existing deploy target). No Netlify, no GitHub Actions change, no Supabase schema change.
- **Operations**: the Worker deploys separately from the site; the site refreshes without a rebuild. The committed baseline keeps local development and builds working when neither GitHub nor the Worker is reachable.
