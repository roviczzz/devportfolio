# Proposal

## Why

In production builds, Vite 8 utilizes Lightning CSS for stylesheet minification. When CSS declarations contain `-webkit-backdrop-filter` declared after the standard `backdrop-filter` property, Lightning CSS deduplicates them and drops the standard `backdrop-filter: blur(...)` declaration completely. Consequently, the standard backdrop blur is missing on deployed builds in Chromium and modern browsers while working in local development. Reordering the declarations and ensuring Vite preserves standard backdrop filter rules resolves this production discrepancy.

## What Changes

- Reorder vendor-prefixed and standard backdrop-filter declarations in `src/styles/App.css` (specifically `.modal-overlay` and `.modal-content::before`) so `-webkit-backdrop-filter` precedes the standard `backdrop-filter`.
- Verify and configure `vite.config.ts` if needed (e.g., `build.cssMinify`) to guarantee standard CSS backdrop filters are preserved across production minification.
- Verify built CSS output in `dist/assets/*.css` includes standard `backdrop-filter: blur(...)` for `.modal-overlay`.

## Capabilities

### New Capabilities
<!-- None -->

### Modified Capabilities
- `modal-dialogs`: Updates overlay and dialog presentation requirements to mandate that production CSS assets retain standard `backdrop-filter` alongside vendor prefixes across build transformations.

## Impact

- `src/styles/App.css`: Order of backdrop-filter declarations.
- `vite.config.ts`: Production CSS build configuration.
- `dist/`: Production asset output.
