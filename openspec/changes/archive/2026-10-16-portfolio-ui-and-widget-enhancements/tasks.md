# Tasks

## 1. Button Hover Contrast & Glassmorphic Styling

- [x] 1.1 Update `.btn-primary:hover` in `src/styles/App.css` with explicit white text color (`#ffffff !important`) and elevated background (`#383338`) to override generic `a:hover`, and verify text remains clearly visible on hover.
- [x] 1.2 Implement 15% glassmorphism styling (`background: rgba(120, 120, 128, 0.15)`, `backdrop-filter: blur(10px)`, `-webkit-backdrop-filter: blur(10px)`, and subtle border) on `.cert-btn`, `.tech-item`, and `.hero-btn.btn-ghost` in `src/styles/App.css`, and verify frosted translucent surfaces render correctly.
- [x] 1.3 Apply 15% glassmorphism styling to `.list-item.clickable` in the projects section and `.modal-menu-item` in `src/styles/App.css`, and verify border highlights and backdrop blur across project entries and modal action links.

## 2. Modal Light Frosted Theme & Mobile Viewport Scaling

- [x] 2.1 Update `.modal-content` background to light frosted glass (`rgba(255, 255, 255, 0.85)`) with `backdrop-filter: blur(16px)`, dark typography, translucent tags, and ensure `.modal-menu-item:hover` preserves text/icon colors without turning black in `src/styles/App.css`, and verify readable light-theme presentation.
- [x] 2.2 Add responsive media query rules in `src/styles/App.css` under `@media (max-width: 640px)` scaling `.modal-content` and `.cert-preview-card` to `calc(100% - 24px)` (max 520px) with adjusted padding, vertical button stack in `.modal-menu`, and min 44px touch targets to eliminate horizontal clipping.
- [x] 2.3 Update `src/components/CertPreviewModal.tsx` container and button styles to harmonize with the mobile ergonomic layout, touch-friendly 44px buttons, and light frosted theme, and verify certificate previews render cleanly.

## 3. Centralized Modal Scroll Lock

- [x] 3.1 Remove instance-level `document.body.style.overflow` manipulation and timer from `src/components/ProjectModal.tsx` to eliminate stale overflow captures.
- [x] 3.2 Implement centralized body scroll lock in `src/pages/Home.tsx` using `useEffect` tied to `Boolean(selectedProject || previewCert)` resetting `document.body.style.overflow` to `''` upon closing, and verify that rapid project opening and closing never freezes background scrolling.

## 4. Widget Framerate Optimization

- [x] 4.1 Update `ShuffleGallery` in `src/components/WidgetCarousel.tsx` to animate tile positions using GPU `transform: translate3d(x, y, 0)` instead of layout `left`/`top` calculations, and verify smooth frame rates during tile shuffling.
- [x] 4.2 Add slide visibility checks to pause background interval timers in `src/components/WidgetCarousel.tsx` when a slide is inactive, and verify timers do not trigger offscreen state updates.
- [x] 4.3 Remove conflicting CSS `transition: transform` rules on `.desk-track` in `src/styles/App.css` to allow `@react-spring/web` uncontested GPU transforms, and verify smooth desk carousel drag and transition physics.

## 5. Verification & Quality Checks

- [x] 5.1 Run project lint (`npm run lint`), unit tests (`npm test`), and TypeScript production build (`npm run build`), and verify all checks pass without errors.
