# Proposal

## Why

The GitHub contributions widget currently spends most of its 280x190 card on three summary stats and a Less/More legend, leaving a 26-week heatmap at 7px cells. The card reads as a dashboard rather than a contribution chart, and the extra numbers compete with the profile link and total.

## What Changes

- Reduce the heatmap from 26 weeks (182 days) to 18 weeks (126 days), the last four months, so the chart can grow.
- Enlarge heatmap cells from 7px to 12px and remove the weekday gutter.
- Remove the current-streak, best-day, and active-day percentage stats.
- Remove the Less/More legend.
- Keep the GitHub profile link, the period contribution total, month labels, and the five-step color scale.
- Remove the now-unused summary fields, types, and tests; keep the total calculation.

**BREAKING**: none for users or data. The snapshot payload, Worker, and admin widget type are unchanged.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `github-contributions`: the heatmap period, labels, legend, and displayed summary requirements change; the snapshot pipeline, first-paint refresh, and admin behavior stay the same.

## Impact

- `src/components/GithubContributions.tsx` — period constant, markup, aria-label, title text.
- `src/utils/githubContributions.ts` and `src/utils/githubContributions.test.ts` — drop streak/best-day/active-percent logic and tests; keep the total.
- `src/styles/App.css` — 18-column grid at 12px cells, remove weekday/stat/legend rules, adjust vertical alignment.
- No Worker, snapshot JSON, database, or dependency changes.
