# Design

## Context

The site is a React/Vite SPA published by GitLab Pages (`.gitlab-ci.yml` `pages` job); it is also mirrored on GitHub. The hero column renders DB-driven widgets from `public.widgets` and dispatches on `type` in `Home.tsx` and the admin preview. The existing large widgets are 280x190 dark cards, and the project's theme tokens are Kanagawa values in `src/styles/App.css:4-10`, with JetBrains Mono already loaded.

GitHub exposes no unauthenticated JSON API for the contribution calendar. The public profile page `github.com/users/<login>/contributions` returns 371 `td[data-date][data-level]` cells plus one tooltip per cell with the count; the counts sum to the displayed yearly total (verified). The page has no CORS header, so the browser cannot read it directly.

See `proposal.md` for motivation and `specs/github-contributions/spec.md` for the behavior contract.

## Goals / Non-Goals

**Goals:**

- Fresh chart data without rebuilding/redeploying the GitLab Pages site.
- No secret in the browser and no token in the widget configuration.
- A card that always renders, including when the Worker or GitHub is unavailable.
- Reuse the existing widget pipeline, theme, and typography; no database migration.
- Keep the GitLab and GitHub repositories in sync by not committing generated data from CI.

**Non-Goals:**

- Showing more than one GitHub account, or per-widget usernames.
- Private contribution detail beyond what the public profile graph shows.
- Historic snapshots, trends, or per-repository breakdowns.
- Moving the site off GitLab Pages.
- Animating the chart or adding timers (the existing `widget-performance` constraints stay untouched).

## Decisions

### 1. Worker cron + KV + runtime fetch, with a committed baseline

The Cloudflare Worker runs on a daily cron, scrapes GitHub, and stores the snapshot in Workers KV. It also serves the snapshot over HTTPS. The site imports a committed baseline for first paint and fetches the Worker on mount.

Alternatives rejected:

- **Browser fetch of a third-party JSON API**: always fresh and no Worker, but makes the chart depend on a hobby service at runtime.
- **GitLab scheduled pipeline that fetches before build**: no Worker, but freshness requires a full Pages deploy once a day.
- **Worker committing to the GitLab repo**: needs a write token, triggers a daily build, and makes the two remotes drift.

The chosen design is the only one that gives no-deploy freshness with no token and no third-party runtime API, while the baseline covers the availability gap.

### 2. Data source: scrape the public profile HTML, with assertions

The Worker fetches `https://github.com/users/roviczzz/contributions` with a descriptive `User-Agent`, extracts each `ContributionCalendar-day` cell (`data-date`, `data-level`, `id`), then associates the count from the matching `tool-tip[for=<id>]`. "No contributions" maps to 0. This yields `{ date, count, level }` per day.

Before writing KV, the Worker asserts: the HTTP status is 2xx, there are 365-372 cells, dates are consecutive, IDs map one-to-one, every level is 0-4, and the summed counts equal the total in the page's activity heading. A failed assertion exits without overwriting KV.

Alternatives rejected:

- **GraphQL `contributionsCollection`**: authoritative, but requires a `read:user` PAT secret and rotation; the default Actions token does not reliably grant user-level fields.
- **Third-party JSON API**: simpler parse, but introduces a second external dependency.

If GitHub changes the markup, the assertion fails loudly and the last good snapshot keeps serving. Swapping to the JSON API is confined to `worker/contributions.mjs`.

### 3. Snapshot contract

```json
{
  "username": "roviczzz",
  "days": [{ "date": "2025-11-09", "count": 9, "level": 2 }]
}
```

No `updatedAt` and no precomputed totals: a timestamp would force a KV write every day even when nothing changed, and totals/streaks are presentation logic that belongs in tested client helpers. The snapshot keeps the full 371-day year; the widget slices the last 182 days.

### 4. Card: 280x190, last 26 weeks, Kanagawa theme

The widget reuses the `widget-large` footprint and gains a `github-widget` class to override its carousel alignment. Layout: header (username + period total), month labels, a 26-column x 7-row CSS grid with 7px cells and 2px gaps, three summary stats, and a legend.

A full-year 53-column grid would need 4px cells at 280 wide and reads as texture; 26 weeks at 7px is legible and leaves room for stats. The two-row split-year alternative shows more data but has an unusual reading order.

Colors use the existing tokens instead of GitHub green: card `#1e2025`, text `--kw-fuji-white` / `--kw-fuji-gray`, empty cell `rgba(220,215,186,0.06)`, and levels anchored on `--kw-spring-green` at 25/45/70/100 percent opacity. This matches the dark interactive widget beside it. The unused coral `public/github-contrib.png` is not a design target.

Cells are plain elements in a CSS grid rather than SVG: fixed dimensions, no scaling need, and the existing stylesheet is plain CSS. Month labels are positioned by the first week of each month; weekday labels are Mon/Wed/Fri.

### 5. Baseline first, then refresh; never replace with invalid data

`src/data/github-contributions.json` is imported at build time (requires `resolveJsonModule: true`). The component initializes state from it, renders immediately, then fetches the Worker URL once on mount. The response replaces state only if it passes a shape check (non-empty `days`, consecutive ISO dates, counts >= 0, levels 0-4). Any failure keeps the current data. No skeleton and no empty state exist, so the card never collapses.

`WORKER_URL` is a public constant in the component; it is not a secret and does not need a CI variable.

### 6. No admin username field

The Worker and the baseline are generated for one fixed account. A configurable username that the Worker ignores would silently show the wrong person's data, so the admin type has no fields. Supporting more accounts would require a `{ users: {...} }` snapshot and a `?user=` parameter; that is out of scope.

### 7. Worker shape, CORS, and caching

`worker/` contains the parser and fetch/parse module, the Worker entry (`scheduled` + `fetch`), a baseline generator, and `wrangler.jsonc` with the KV binding and `crons: ["17 5 * * *"]`. The Worker is plain ESM JavaScript: it avoids adding `@cloudflare/workers-types` and keeps the site's browser-oriented tsconfig and ESLint config out of the Worker.

The `fetch` handler returns the KV value with `Content-Type: application/json`, `Cache-Control: public, max-age=3600`, and `Access-Control-Allow-Origin` for the GitLab Pages origin plus `http://localhost:3000`. If KV is empty (before the first cron), it returns 404; the site keeps its baseline. A one-hour browser cache keeps repeat visits off KV without meaningful staleness.

Deployment is manual (`npx wrangler deploy`) rather than a CI job: the Worker changes rarely, and a separate deploy workflow would add a token to the site's CI.

### 8. Stats semantics

All stats are computed over the displayed 182 days: total = sum of counts; current streak = consecutive days with count > 0 ending on the most recent day (0 if that day is 0); best day = highest count, ties resolved to the most recent day; active percentage = days with count > 0 divided by 182, rounded. These live in `src/utils/githubContributions.ts` and are unit tested.

### 9. Accessibility and interaction

The heatmap carries `role="img"` with an aria-label summarising the account, period, and total. Individual cells are not focusable (182 tab stops would be hostile); each cell gets a native `title` for mouse tooltips. The card header links to the GitHub profile. No animation.

## Risks / Trade-offs

- **GitHub markup change** -> The parser assertions stop the write and keep the previous snapshot; the site still renders. Recovery is a parser update, or switching the source to the JSON API in one module.
- **Free-plan cron CPU (10ms)** -> Parsing ~226KB of HTML is the budget risk. Measure on deploy; if exceeded, switch to the ~16KB JSON source or the $5/month plan. The baseline masks any failed run.
- **Worker outage, quota, or CORS misconfiguration** -> The site keeps the baseline; the chart is stale but never blank. The known cost is that a stale card has no visible "updated" marker.
- **Baseline staleness in local development** -> Local dev shows the committed snapshot until regenerated. Acceptable; the Worker is the production source.
- **Public data is public** -> The endpoint serves exactly what the GitHub profile already shows; no private detail is added.
- **Two repos** -> No CI-generated commits, so GitLab and GitHub stay in sync. The Worker config lives in the repo but deploys independently.
- **KV eventual consistency** -> A write propagates globally within about a minute; at one write per day this is invisible.

## Migration Plan

1. Create the KV namespace and deploy the Worker with the username and CORS origins configured.
2. Trigger the scheduled handler once (dashboard or local scheduled route) and verify the endpoint returns a valid snapshot.
3. Generate the committed baseline with the Worker's fetch/parse module and commit it with the site change.
4. Ship the site change; add a `github` widget row in the admin dashboard and enable it.
5. Rollback: disable or delete the widget row (DB-driven, no deploy needed), or revert the site commit to remove the type. The Worker and KV can remain unused; no relational data is migrated or destroyed.

## Open Questions

- The exact Workers subdomain and KV namespace ID are created at deploy time and only fill in the endpoint constant.
- Whether a custom domain fronts GitLab Pages; if so, add that origin to the CORS allowlist. Localhost and the known GitLab Pages origin are already listed.
- Whether the free CPU budget holds for the HTML parse is measured during deployment; the fallback is documented above and does not change the spec, approach, or task order.
