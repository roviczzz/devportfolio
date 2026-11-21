# Tasks

## 1. Trim the summary helper

- [x] 1.1 Replace `summarize` with `totalContributions(days): number` in `src/utils/githubContributions.ts`, delete `ContributionSummary` and `BestDay`, and update the component to use the new helper; verify `npx tsc -b` reports no type errors.
- [x] 1.2 Update `src/utils/githubContributions.test.ts` to keep only the total cases (a populated period and an empty period) and run `npm test -- githubContributions`; verify the suite passes.

## 2. Resize and trim the component

- [x] 2.1 Set `WEEKS = 18` and `DAYS = 126`, remove `WEEKDAY_LABELS` and the weekday markup, and delete the `.gh-stats` and `.gh-legend` blocks; verify `GithubContributions.tsx` renders only the header, month labels, and grid.
- [x] 2.2 Update the header `title` and chart `aria-label` to say "last 4 months" and use `totalContributions(days)`; verify the rendered label no longer mentions streak, best day, or active percentage.

## 3. Restyle the chart

- [x] 3.1 Change `.gh-months` and `.gh-grid` to 18 columns of 12px with 2px gaps, remove the 18px month-label offset, and delete the weekday, stat, and legend rules; verify the grid measures 250x96 inside the 252px inner width.
- [x] 3.2 Set `.gh-widget` to `justify-content: center` with an 8px gap and verify the 280x190 card shows the header and chart as one balanced block with no clipping.

## 4. Integration checks

- [x] 4.1 Run `npm test`, `npm run lint`, and `npm run build`; verify all pass.
- [x] 4.2 In `npm run dev`, verify the public card shows 18 columns, no weekday labels, no legend, no stats, the profile link, and the 4-month total; then block the Worker request and verify the baseline still renders the same card.
- [x] 4.3 Open the admin widgets preview for the GitHub type and verify it renders the same trimmed card as the public page.

## Workflow follow-up

- Archive the change with `openspec archive simplify-github-contributions-widget` after the implementation is verified.
