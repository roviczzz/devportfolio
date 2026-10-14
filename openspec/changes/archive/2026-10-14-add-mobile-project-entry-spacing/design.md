# Design

## Context

Project entries on the landing page are direct children of `.two-col`, a grid with a 37px gap (`src/styles/App.css:386`). At `max-width: 706px`, `.two-col` becomes `display: contents` (`src/styles/App.css:516`), so the grid box — and its gap — vanishes; the entries flow as plain blocks under `.projects-section`, which has no spacing rules. `.list-item` has no margin (`App.css:420`), so entries touch. Larger views are unaffected because the grid gap still applies. See proposal.md for motivation and `specs/landing-page-layout/spec.md` for requirements.

## Goals / Non-Goals

**Goals:**
- Restore visible separation between project entries at ≤706px with a single, narrowly scoped CSS rule.
- Guarantee byte-identical rendering for viewports >706px and for all non-Projects sections.

**Non-Goals:**
- Restructuring `Home.tsx` markup or the `.two-col` layout pattern.
- Adjusting spacing values in other sections or breakpoints.
- Automated visual-regression test infrastructure (verification is manual).

## Decisions

**1. CSS-only margin rule, not a markup wrapper.** Alternative considered: wrap entries in `.list-group` (already `display:flex; column; gap:15px`). Rejected — inside the desktop `.two-col` grid all four wrapped items would collapse into one grid cell, changing the desktop 2×2 layout (violates "do not modify other views"). A sibling-combinator margin adds no DOM and cannot affect other views.

**2. Breakpoint 706px, not the more common 767px.** The spacing problem exists exactly where `.two-col` loses its gap: `max-width: 706px`. A rule at 767px would also hit the 707–767px range where the 37px grid gap still applies, producing double spacing (37px gap + 12px margin) — an unintended change to a working view. The rule therefore lives inside the existing `@media (max-width: 706px)` block.

**3. Adjacent sibling selector with `margin-top`.** `.projects-section .list-item.clickable + .list-item.clickable { margin-top: 12px; }` adds space only *between* entries — no trailing margin after the last one. Alternatives: `margin-bottom` on all (trailing gap before section end) or `gap` on the section (would require making `.projects-section` flex/grid, affecting header-to-list spacing and every child).

**4. Scope to `.projects-section`.** `.list-item.clickable` currently appears only in the Projects section (`Home.tsx:285-313`), but the extra qualifier makes the rule immune if clickable items are added to other sections later.

**5. 12px value.** User-selected. Sits between item padding (11px) and list-group gap (15px), consistent with the card rhythm.

## Risks / Trade-offs

- [Future refactors move `.two-col`'s collapse breakpoint] → The rule and the layout both live in `App.css`; if 706px changes, they change together. Comment at the rule ties it to the `.two-col` `display: contents` behavior.
- [Future `.list-item.clickable` reuse outside Projects] → Mitigated by the `.projects-section` qualifier.
- [Manual-only verification] → Mitigated by an explicit two-viewport check task (≤706px and >706px) in tasks.md.

## Migration Plan

Single CSS rule in an existing stylesheet; deploys with the normal Netlify build. Rollback = delete the rule. No data, API, or env changes.

## Open Questions

None — breakpoint, selector, scope, and value are decided.
