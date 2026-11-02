# Tasks

## 1. CSS Styling Refactor

- [x] 1.1 Update `.modal-content` in `src/styles/App.css` to add `position: relative`, `isolation: isolate`, and move `backdrop-filter`, `-webkit-backdrop-filter`, and translucent background styling to a `.modal-content::before` pseudo-element with `position: absolute`, `inset: 0`, `z-index: -1`, `border-radius: inherit`, and `pointer-events: none`.
- [x] 1.2 Inspect `src/styles/App.css` for any mobile breakpoint overrides (`@media (max-width: 640px)`) targeting `.modal-content` or `.modal-overlay` and verify that the `::before` pseudo-element inherits border-radius and dimensions accurately without clipping scrollbars.

## 2. Modal Components Audit & Testing

- [x] 2.1 Audit `src/components/ProjectModal.tsx` and `src/components/CertPreviewModal.tsx` to verify DOM layers and z-index ordering so interactive elements (buttons, images, links) remain fully clickable above the pseudo-element background.
- [x] 2.2 Run unit and lint checks via `npm run lint` and `npm test` to ensure no regressions or test breakages were introduced.

## Workflow follow-up

- Verify visual rendering across Chromium and Firefox browsers to confirm frosted glass blur presence.
- Archive the change after verification.
