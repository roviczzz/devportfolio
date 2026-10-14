# Proposal

## Why

On mobile viewports (≤706px), project entries in the landing page's Projects section render flush against each other with zero spacing. At that breakpoint the `.two-col` grid switches to `display: contents` (`src/styles/App.css:516`), which removes the 37px grid gap that separates entries on larger views, and no other spacing source applies — `.list-item` has no margin and the entries are not wrapped in a gap-bearing container. The entries visually merge into a single block.

## What Changes

- Add one mobile-only CSS rule giving each consecutive project entry (`.projects-section .list-item.clickable`) a 12px top margin at `max-width: 706px`, the exact breakpoint where the grid gap disappears.
- No changes to desktop, tablet, or the 707–767px range, where the existing 37px grid gap already separates entries.
- No changes to markup, TypeScript, or other sections.

## Capabilities

### New Capabilities

- `landing-page-layout`: responsive layout behavior of the public landing page — how sections and their entries are positioned and spaced across viewports. Initial requirement: visible separation between project entries in the Projects section on mobile.

### Modified Capabilities

(none — the project has no existing specs)

## Impact

- **Code**: `src/styles/App.css` only — a single rule inside the existing `@media (max-width: 706px)` block.
- **Views affected**: mobile only (≤706px). Desktop and tablet layouts unchanged.
- **Dependencies/APIs**: none.
- **Tests**: no existing tests cover CSS; verification is visual (browser at mobile and desktop widths).
