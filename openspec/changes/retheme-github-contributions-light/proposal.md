# Proposal

## Why

The GitHub contributions widget is the only landing-page card still dressed in the dark Kanagawa "developer widget" palette and JetBrains Mono. Against a page shell that is white, Geist, and near-black ink, it reads as a foreign panel. Aligning it with the light page makes the hero column coherent without touching the widget's data or behavior.

## What Changes

- Render the contributions card on the light page surface: a translucent frosted-white card that blurs its backdrop, near-black ink text, and the Geist typeface.
- Give the card the modal dialogs' glass treatment: `rgba(255, 255, 255, 0.85)` with a `16px` backdrop blur and its `-webkit-` prefix.
- Replace the five-step green heatmap with a five-step monochrome ink ramp on white, keeping the empty cell clearly lighter than level 1 so "no contributions" stays distinguishable.
- Apply the same ink color to the profile link and period total; let the link keep the page's standard fade-on-hover.
- Keep the shared dark `.widget-large` card and the other widget types untouched; the GitHub card opts out locally.
- Keep the profile link, four-month total, month labels, 18-week / 12px grid, cell tooltips, aria label, first-paint baseline, live refresh, and admin preview exactly as they are.
- **BREAKING**: none. No data, API, Worker, schema, or dependency changes.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `github-contributions`: add the light-page visual contract for the card (translucent frosted-white surface with a blurred backdrop, Geist typography, monochrome five-step ink scale) and the requirement that the empty cell remain distinguishable from level 1.

## Impact

- `src/styles/App.css` — the `.github-widget` card override (translucent background plus `backdrop-filter` declarations) plus `.gh-widget`, `.gh-user`, `.gh-total`, `.gh-month`, `.gh-cell`, and `.gh-level-1` through `.gh-level-4`.
- No component, test, Worker, snapshot JSON, database, or dependency changes.
- The modal styles and the `glassmorphic-styling` capability are unchanged; the glass guarantee for this card lives in `github-contributions`.
- The frosted card will sit beside dark sibling widgets in the hero column; this is an accepted tradeoff, and the shared `.widget-large` rule stays as is.
