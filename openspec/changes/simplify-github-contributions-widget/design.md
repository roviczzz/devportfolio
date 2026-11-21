# Design

## Context

The widget is a fixed 280x190 card (`widget-large`) with 14px side padding, leaving 252px of inner width. It renders the last 26 weeks from the full-year snapshot, then refreshes from the Worker on mount. The current card stacks a header, month labels, a 26-column heatmap with a weekday gutter, three stats, and a Less/More legend. See `proposal.md` for motivation and `specs/github-contributions/spec.md` for the behavior contract.

## Goals / Non-Goals

**Goals:**

- Fit the last four months into a larger, legible heatmap without changing the card footprint.
- Keep the header link and period total, and keep the first-paint/baseline behavior untouched.

**Non-Goals:**

- Changing the snapshot payload, Worker, admin widget type, or data refresh path.
- Making the card larger or responsive; the 280x190 footprint stays.

## Decisions

### 1. Period: 18 weeks (126 days)

The heatmap is week-column based, so the period is expressed in weeks rather than calendar months. Eighteen weeks is 126 days, about four months, and always produces 18 columns.

Alternatives rejected:

- **Exact calendar months**: the number of columns varies between 17 and 18 depending on the current date, which complicates the CSS grid and the spec.
- **17 weeks**: 119 days, slightly tighter but leaves 32px of unused width at 12px cells.

### 2. Cells: 12px with 2px gaps

With the weekday gutter removed, the grid can use the full 252px inner width:

```
18 columns * 12px + 17 gaps * 2px = 250px
 7 rows    * 12px +  6 gaps * 2px =  96px
```

Twelve pixels is the largest cell that fits 18 columns. Thirteen pixels would need a 1px gap (251px) and reads as cramped; anything larger requires growing the card, which shifts the hero column and is out of scope.

Month labels move from 7px to 8px and lose the 18px left offset that aligned them past the weekday gutter.

### 3. Remove the weekday labels and legend, keep the color scale

The Mon/Wed/Fri gutter existed to orient a dense 26-week grid. At 18 columns the grid is short enough to read without it, and removing it frees the width for larger cells. The five-step green scale stays; the Less/More legend goes because the cells and the per-cell `title` tooltips carry the values.

The card keeps only the header (profile link + period total) and the chart. `summarize()` is replaced by `totalContributions(days): number`; `ContributionSummary` and `BestDay` are deleted, and the unit test shrinks to the total.

### 4. Vertical layout: centered block

The trimmed content is about 128px tall in a 166px inner height. `.gh-widget` switches from `space-between` to `center` with an 8px gap, so the header and chart sit as one balanced block instead of pinning the chart to the bottom. `flex-start` remains the fallback if the profile link should hug the top edge.

### 5. Copy and accessibility

The header total's `title` and the chart's `aria-label` change from "last 26 weeks" to "last 4 months" so the number is not misread as a yearly total. The aria-label keeps the account, period, and total, and drops streak/best-day/active text. Individual cells stay non-focusable with native `title` tooltips.

## Risks / Trade-offs

- **18 weeks spans five partial month labels** (for example Jul-Nov) → acceptable; labels are informational, and the period is defined in weeks.
- **Removing the legend makes the scale less self-explanatory** → cells keep their `title` tooltips and the chart keeps its aria-label, so values remain available without the legend.
- **The total changes meaning** from a 26-week total to a 4-month total → the `title` and aria-label state the new period explicitly.
- **12px is the ceiling at 280px wide** → a larger chart needs a card resize, which is a separate change.
- **Vertical slack** → centering the block avoids a top-heavy card; `flex-start` is the one-line fallback.

## Migration Plan

No data or Worker migration. Deploy the site change; the baseline and live snapshot continue to supply the full year and the widget slices the last 126 days. Rollback is a revert of the site commit; the widget data and admin row are unchanged.
