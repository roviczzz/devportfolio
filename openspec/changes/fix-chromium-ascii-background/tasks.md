# Tasks

## 1. CSS Prefix Ordering and Vite Configuration

- [x] 1.1 In `src/styles/App.css`, reorder backdrop filter declarations so `-webkit-backdrop-filter` precedes `backdrop-filter` across `.modal-overlay`, `.modal-content::before`, and any other modal rules.
- [x] 1.2 In `vite.config.ts`, set `build.cssMinify: 'esbuild'` (or configure CSS minification) to guarantee standard `backdrop-filter` properties are not stripped during build minification.

## 2. Verification and Build

- [x] 2.1 Run `npm run lint` and `npm test` to verify linting and test suite pass without regressions.
- [x] 2.2 Run `npm run build` and inspect `dist/assets/*.css` to verify `.modal-overlay` contains `backdrop-filter:blur(4px)` in the minified output.
