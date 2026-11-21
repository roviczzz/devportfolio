# Tasks

## 1. Worker snapshot pipeline

- [x] 1.1 Create `worker/parse.mjs` exporting `fetchContributions(username)` and `parseContributions(html, today)`: request `https://github.com/users/<username>/contributions` with a descriptive `User-Agent`, parse `td[data-date][data-level]` with counts read from the matching `tool-tip[for=<id>]` (`"No contributions"` → 0), sort by date, and return `{ username, days }`. Assert 2xx status, 365-372 cells, consecutive dates with no duplicates, one tooltip per cell, levels 0-4, and a summed count equal to the page's activity heading; throw before returning when any assertion fails.
- [x] 1.2 Add `worker/parse.test.mjs` with a small inline HTML fixture (leading partial week, a `"No contributions"` tooltip, two identical peak days) and add `worker/**/*.test.mjs` to `include` in `vitest.config.ts`; verify `npm test` passes for the happy path and for each rejection case (missing tooltip, non-consecutive dates, out-of-range level, total mismatch).
- [x] 1.3 Create `worker/index.mjs` with a `scheduled` handler that writes the parsed snapshot to the `CONTRIBUTIONS` KV binding and a `fetch` handler that returns the KV value as `application/json` with `Cache-Control: public, max-age=3600`, an `Access-Control-Allow-Origin` allowlist for `https://rovicrodriguez.gitlab.io` and `http://localhost:3000`, and `404` when KV is empty. Verify with `npx wrangler dev --test-scheduled`: a triggered run followed by a request returns the snapshot and the expected headers, and an empty namespace returns 404.
- [x] 1.4 Create `worker/wrangler.jsonc` with the worker name, the `CONTRIBUTIONS` KV namespace binding, and `crons: ["17 5 * * *"]`. Verify `npx wrangler deploy --dry-run` resolves the configuration and lists the scheduled trigger.
- [x] 1.5 Create `worker/generate-baseline.mjs` reusing `fetchContributions` to write `src/data/github-contributions.json`, and document the deploy and regeneration commands in `worker/README.md`. Verify the generated file parses as JSON with a `username` string and 371 consecutive day entries, and that the README commands run as written.

## 2. Client data helpers

- [x] 2.1 Add `src/utils/githubContributions.ts` with the snapshot types, `isValidSnapshot` (non-empty `days`, consecutive `YYYY-MM-DD` dates, integer counts ≥ 0, integer levels 0-4), `selectRecentDays(snapshot, 182)`, and `summarize(days)` returning total, current streak (0 when the most recent day is 0), best day (most recent of tied peaks), and rounded active-day percentage over the supplied window.
- [x] 2.2 Add `src/utils/githubContributions.test.ts` covering the streak at a zero boundary and an unbroken run, tied peak days, 0% and rounded active percentages, a slice shorter than 182 days, and rejection of malformed payloads (gapped dates, negative count, level 5, missing `username`). Verify `npm test` passes.

## 3. Widget card

- [x] 3.1 Enable `resolveJsonModule` in `tsconfig.app.json`, import `src/data/github-contributions.json` in the component, and verify `npm run build` compiles the import with no TypeScript errors.
- [x] 3.2 Add `src/components/GithubContributions.tsx`: initialize state from the committed baseline, render the header (username linking to the profile, displayed-period total), month labels, 26x7 heatmap grid from `selectRecentDays(..., 182)` with a 7px/2px cell grid and a five-step legend, three summary stats, `role="img"` with a summary `aria-label`, and a `title` per cell. Fetch the Worker once on mount and replace state only when `isValidSnapshot` passes; keep the current data on any failure. Verify in `npm run dev` that the card renders before the response arrives, updates after it, and stays fully rendered with the endpoint blocked in devtools.
- [x] 3.3 Add `.github-widget` rules to `src/styles/App.css` overriding the `widget-large` alignment with `justify-content: flex-start; align-items: stretch; padding: 12px 14px`, plus grid, cell level (`--kw-spring-green` at 25/45/70/100%), empty-cell `rgba(220,215,186,0.06)`, label, stat, and legend styles using `--kw-fuji-white`, `--kw-fuji-gray`, `--kw-carp-yellow`, and the existing mono font. Verify at the 280x190 footprint in `npm run dev` that no cell, label, or stat overflows the card and the level ramp is distinguishable.

## 4. Public and admin wiring

- [x] 4.1 In `src/pages/Home.tsx`, dispatch `w.type === 'github'` to `GithubContributions` and append `github-widget` to the card class alongside the existing type-specific classes. Verify a `github` widget row renders the card in the hero stack at `npm run dev`.
- [x] 4.2 In `src/pages/admin/AdminWidgets.tsx`, add the `github` option to the type selector with no configuration fields and dispatch it to `GithubContributions` in the preview. Verify the editor offers the type, shows no extra inputs, and previews the same card as the landing page.
- [x] 4.3 Create a `github` widget row in the admin dashboard and enable it; verify it appears in the public hero stack and that disabling, reordering, renaming, and deleting it behave like the existing widget types.

## 5. Integration verification

- [x] 5.1 Run `npm run lint`, `npm test`, and `npm run build`; verify all pass and the production build contains the baseline snapshot.
- [x] 5.2 Deploy the Worker, trigger the scheduled handler once, and verify the endpoint returns a valid snapshot to the GitLab Pages origin including the `Access-Control-Allow-Origin` header; record the cron run's CPU time in the Workers dashboard to confirm it fits the free-plan 10ms budget, switching the source in `worker/parse.mjs` if it does not.
- [ ] 5.3 After the GitLab Pages deploy, load the site with the Worker reachable and unreachable; verify the card shows the fresh total in the first case and the committed baseline in the second, with no layout shift or blank state.

## Workflow follow-up

- Archive the change once the deployed site and Worker satisfy the spec requirements.
- Add the selected Workers subdomain and KV namespace ID to the endpoint constant and README after the first deployment.
