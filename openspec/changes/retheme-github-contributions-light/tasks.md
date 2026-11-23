# Tasks

## 1. Card surface and typography

- [x] 1.1 Override `.github-widget` with a translucent frosted-white surface (`rgba(255, 255, 255, 0.85)`) and `backdrop-filter: blur(16px)` with the `-webkit-` prefix, matching the modal glass values, without changing the shared `.widget-large` rule; verify the card shows a blurred backdrop while the typing test, puzzle, and gallery cards stay dark.
- [x] 1.2 Switch `.gh-widget` from JetBrains Mono to `var(--font-body)` and set its text to `#1d1d1f`; verify the card text renders in Geist and near-black ink on both the landing page and the admin preview.
- [x] 1.3 Set `.gh-user` and `.gh-total` to `#1d1d1f` and remove the yellow `.gh-user:hover` override; verify the total is legible on white and the profile link uses the page's standard fade-on-hover.
- [x] 1.4 Set `.gh-month` to `#646468`; verify month labels remain readable against the white card.

## 2. Monochrome heatmap scale

- [x] 2.1 Replace the `.gh-cell` empty background with 3% ink via `color-mix`; verify empty cells are visibly lighter than level 1.
- [x] 2.2 Replace `.gh-level-1` through `.gh-level-4` with 12% / 28% / 52% / 100% ink steps; verify the five steps increase monotonically in darkness and level 4 is full `#1d1d1f`.
- [x] 2.3 Confirm no Kanagawa token or JetBrains Mono declaration remains in the `.gh-*` rules by searching `src/styles/App.css`; verify the only remaining references belong to other widgets and labels.

## 3. Integration verification

- [x] 3.1 Run `npm run lint`, `npm test`, and `npm run build`; verify all three pass.
- [x] 3.2 Inspect the landing page and admin widget preview in a browser; verify the frosted white card, Geist text, ordered ink ramp, glass matching the modals, untouched sibling widgets, and unchanged cell tooltips, month labels, period total, and aria label.
