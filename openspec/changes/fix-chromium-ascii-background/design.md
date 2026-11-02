# Design

## Context

See `proposal.md` for background and motivation.
In `src/styles/App.css`, `.modal-overlay` currently declares:
```css
backdrop-filter: blur(4px);
-webkit-backdrop-filter: blur(4px);
```
In Vite 8 production builds, Lightning CSS treats consecutive prefixed declarations targeting the same property as duplicates and keeps the last declaration. Because `-webkit-backdrop-filter` is last, Lightning CSS drops `backdrop-filter: blur(4px)`. Modern Chromium and Firefox browsers do not render `-webkit-backdrop-filter` without standard `backdrop-filter`, causing the overlay backdrop blur to disappear in production.

## Goals / Non-Goals

**Goals:**
- Guarantee that both `-webkit-backdrop-filter` and standard `backdrop-filter` are emitted and retained in production minified CSS bundles (`dist/assets/*.css`).
- Ensure consistent overlay blur rendering on local development and deployed production builds.

**Non-Goals:**
- Modifying modal animation physics, geometry, or modal button styles.

## Decisions

### 1. Vendor prefix order and Vite CSS minification
- **Decision**: 
  1. Reorder backdrop filter declarations in `src/styles/App.css` so `-webkit-backdrop-filter` appears before standard `backdrop-filter`.
  2. Configure `vite.config.ts` with `build: { cssMinify: 'esbuild' }` or configure Lightning CSS targets so standard `backdrop-filter` is never stripped during minification.
- **Rationale**: Having `-webkit-` first follows standard CSS linting rules (prefixes first, standard last) and prevents minifiers from discarding the standard property. Using `esbuild` for CSS minification in Vite provides 100% deterministic preservation of standard and prefixed properties.
- **Alternatives Considered**: 
  - *Keep default Lightning CSS without config*: Reordering prefixes alone helps, but setting `cssMinify: 'esbuild'` or verifying build output guarantees no silent property stripping on future builds.

## Risks / Trade-offs

- **[Risk]** `cssMinify: 'esbuild'` bundle size difference compared to Lightning CSS.
  - *Mitigation*: The size difference is negligible (< 1 KB) while avoiding CSS property dropping bugs.
