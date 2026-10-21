# Tasks

## 1. Modal Dialog Refinements

- [x] 1.1 Add backdrop blur filter (`backdrop-filter: blur(4px); -webkit-backdrop-filter: blur(4px);`) to `.modal-overlay` in `src/styles/App.css` and verify the frosted background effect when opening `ProjectModal`.
- [x] 1.2 Update `.modal-menu-item` and `.modal-menu-back` in `src/styles/App.css` to enforce `font-family: var(--font-body)`, 500 weight, and uniform text color, verifying visual parity between Back and Website/Source buttons.

## 2. Social Links Hover Dynamics

- [x] 2.1 Override global `a:hover` opacity on `.social-links-section a:hover` (`opacity: 1;`) in `src/styles/App.css` and verify social link items do not dim when hovered.
- [x] 2.2 Add targeted hover rules for `.item-image`, `.item-title`, and `.item-subtitle` within `.social-links-section .list-item-row:hover` in `src/styles/App.css`, verifying icon transform and crisp text contrast.

## 3. Command Palette Refinements

- [x] 3.1 Apply `font-family: var(--font-body) !important;` across `.command-palette` and child elements in `src/styles/App.css`, verifying Geist typeface across inputs, headers, and list items.
- [x] 3.2 Add `label: 'View'` to each project item in `filteredProjects` within `src/pages/Home.tsx` and verify 'View' replaces 'Action' on project search items.

## 4. Validation

- [x] 4.1 Run `npm test`, `npm run lint`, and `npm run build` to verify all tests pass, lint rules are satisfied, and production build succeeds without errors.

## 5. Project Card Cover Thumbnail

- [x] 5.1 Update `.list-item.clickable.has-thumb`, `.project-thumb`, and `.project-item-text` in `src/styles/App.css` to render a cover-style thumbnail spanning the full width from top to middle of the card with labels beneath.
- [x] 5.2 Update `getOptimizedUrl` dimensions for project thumbnails in `src/pages/Home.tsx` to match the cover banner aspect ratio.

## 6. Card Hover Interactions

- [x] 6.1 Remove hover outline (`border-color` intensification) on `.cert-btn:hover` in `src/styles/App.css`.
- [x] 6.2 Update `.tech-item:hover` in `src/styles/App.css` to adopt certification hover style (`transform: translateY(-1px)`, box shadow, background) instead of scaling.
- [x] 6.3 Remove `transform: scale(...)` from `.list-item-row:hover` in `src/styles/App.css`.

## 7. Follow-up Validation

- [x] 7.1 Run `npm test`, `npm run lint`, and `npm run build` to verify all tests pass, lint rules are satisfied, and production build succeeds without errors.

## 8. Card Typography Hierarchy Refinements

- [x] 8.1 Update `.project-item-text .item-title`, `.project-item-text .item-meta`, and `.project-item-text .item-desc` in `src/styles/App.css` to implement distinct typography hierarchy with varied font weights and adjusted font sizes.
- [x] 8.2 Update `.list-item-row .item-title` and `.list-item-row .item-subtitle` in `src/styles/App.css` to adopt certification card typography (`500` weight at `14px` for title, `400` weight at `12px` for subtitle).
- [x] 8.3 Update `.social-links-section .item-title` and `.social-links-section .item-subtitle` in `src/styles/App.css` to adopt certification card typography (`500` weight at `14px` for title, `400` weight at `12px` for subtitle).

## 9. Admin Dashboard Project Cover Adjustment & Live Preview

- [x] 9.1 Add cover display controls (select/set cover image from project images) to the project editor form in `src/pages/admin/AdminProjects.tsx`.
- [x] 9.2 Add a real-time card preview to the project editor form in `src/pages/admin/AdminProjects.tsx` rendering the project cover banner and typography hierarchy before updating/applying.

## 10. Final Validation

- [x] 10.1 Run `npm test`, `npm run lint`, and `npm run build` to verify all tests pass, lint rules are satisfied, and production build succeeds without errors.
