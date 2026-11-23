# Design

## Context

The widget is a fixed 280x190 card. `GithubContributions.tsx` contains no color or font literals; every visual value lives in `App.css` under `.github-widget` and the `.gh-*` rules. The card currently inherits a dark `#1e2025` surface from the shared `.widget-large` class, which also styles the typing test, puzzle, and gallery widgets, and uses the Kanagawa tokens plus JetBrains Mono. The landing page shell itself is white, Geist, and near-black ink. The modal dialogs supply the page's glass reference: `.modal-content::before` uses `rgba(255, 255, 255, 0.85)` with `backdrop-filter: blur(16px)` and the `-webkit-` prefix over an isolated parent. See `proposal.md` for motivation and the spec delta for the required behavior.

## Goals / Non-Goals

**Goals:**

- Move only the contributions card into the light visual language without altering its data path, geometry, or content.
- Keep zero-contribution cells distinguishable from level-1 cells on a white background.
- Leave the other widget types and the shared card rule untouched.

**Non-Goals:**

- Changing the 18-week period, 12px cell grid, month labels, tooltips, aria label, baseline snapshot, Worker, or admin preview behavior.
- Introducing new fonts, colors, dependencies, or a theme-switching mechanism.
- Changing the modal styles or the `glassmorphic-styling` capability; the glass guarantee for this card lives in `github-contributions`.

## Decisions

### 1. CSS-only implementation

All affected values are already CSS. Editing roughly eight rules in `App.css` is sufficient; no component, utility, or test needs to change. This keeps the diff proportional to a visual-only change.

### 2. Local card override instead of changing `.widget-large`

`.widget-large` is shared by three other widget types. Changing it globally would retheme widgets outside this change's scope. A local override on `.github-widget` replaces the shared dark surface with a translucent glass surface. The background MUST be translucent: an opaque white background would block the backdrop blur entirely. Accepted consequence: the frosted card sits beside dark sibling cards; the gray label outside every card is already rendered on the white page, so this reduces the existing mismatch.

### 3. Geist via the existing body token

`.gh-widget` switches from `'JetBrains Mono'` to `var(--font-body)` so it follows the page's Geist stack. The explicit yellow `.gh-user:hover` rule is removed so the global link fade applies. JetBrains Mono remains in use elsewhere (typing test, widget labels), so the typography capability is unaffected.

### 4. Monochrome ink ramp: 3 / 12 / 28 / 52 / 100%

Empty and levels 1-3 use `color-mix(in srgb, #1d1d1f <pct>%, #fff)`; level 4 uses `#1d1d1f` directly. `#1d1d1f` matches the page body text. The `color-mix` pattern is already used by the current green steps, so it adds no new browser constraint.

The 3% empty step is deliberate: a naive 6% empty plus 8% level 1 produces nearly identical grays, which would erase the distinction between no activity and minimal activity. The chosen spread gives each step visible separation at 12px.

Alternatives rejected:

- **GitHub light green ramp** — most recognizable as a contribution chart, but introduces a color outside the site palette.
- **iOS blue accent ramp** — uses the page's only real accent, but a blue heatmap reads unlike a contribution chart.
- **Ink ramp capped at 75% for level 4** — softer, but compresses the top steps; full ink was chosen so the chart remains legible at a glance.

### 5. Secondary text

Month labels use `#646468`, an existing secondary-text color in `App.css`, rather than a new gray.

### 6. Frosted glass values and placement

The card uses the modal dialogs' glass values: `background: rgba(255, 255, 255, 0.85)` plus `backdrop-filter: blur(16px)` and `-webkit-backdrop-filter: blur(16px)`. Applying them directly to `.github-widget` keeps the change to one rule. Unlike `.modal-content`, the card has no opaque child layer to work around, so duplicating the modal's `::before` layer and `isolation: isolate` would add no benefit.

Alternatives rejected:

- **Duplicating the modal's `::before` + isolation pattern** — an extra layer for no visual gain on this card.
- **A lighter 10px blur** — diverges from the modal treatment the card is meant to match.

## Risks / Trade-offs

- **The three middle ink steps may be hard to distinguish at 12px** → the ramp widens each step and the per-cell `title` tooltips remain; verify visually in a browser after implementation.
- **Frost may read subtly and translucency may soften text contrast** → `0.85` white with a `16px` blur matches the modal treatment; verify visually in task 3.2.
- **White card next to dark sibling widgets** → accepted scope boundary; `.widget-large` stays shared.
- **`color-mix` support** → already relied on by the existing heatmap, so no new compatibility surface.

## Migration Plan

No data or Worker migration. Deploy the CSS change; the baseline and live snapshot continue to feed the same component. Rollback is a revert of the site commit.

## Open Questions

None.
