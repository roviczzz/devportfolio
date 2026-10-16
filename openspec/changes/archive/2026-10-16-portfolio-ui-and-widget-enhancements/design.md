# Design

## Context

See `proposal.md` for motivation and background.

The application is a React 19 SPA using Vite, TypeScript, and `@react-spring/web` animations with global CSS in `src/styles/App.css` and `src/styles/index.css`. The public page is hosted in `Home.tsx` and mounts interactive modals (`ProjectModal.tsx`, `CertPreviewModal.tsx`) and widgets (`WidgetCarousel.tsx`, `DeskCarousel.tsx`, `PhotoCarousel.tsx`).

Currently:
1. `SpringButton` renders an `<a>` tag for href targets, causing generic `a:hover` styles in `index.css` to turn `.btn-primary` text black against a dark background.
2. Interactive controls across certifications, tech stack, resume, project cards, and modal menus use flat solid or low-opacity fills without frosted glass depth.
3. Modals use a white container (`#ffffff`) that occupies almost 100% of mobile viewports and lacks dark glass consistency.
4. Each `ProjectModal` instance attempts to capture and restore `document.body.style.overflow` upon mount and unmount. Because `useTransition` allows concurrent mounting of exiting and entering modal instances, stale computed styles (`overflow: hidden`) are captured and restored on exit, locking page scroll permanently.
5. `ShuffleGallery` animates CSS `left` and `top` properties via spring physics, causing layout thrashing and dropped frames. Recurring slide timers run continuously in the background even when hidden.

## Goals / Non-Goals

**Goals:**
- Guarantee crisp contrast and readability on all button hover states.
- Establish a consistent 15% glassmorphic aesthetic (`rgba(120, 120, 128, 0.15)` / `rgba(255, 255, 255, 0.15)`) with backdrop blur and delicate borders across specified controls.
- Transform modals into light frosted glass containers (`rgba(255, 255, 255, 0.85)`) with backdrop blur, high-contrast text, non-black button hover contrast, and responsive mobile scaling (70–80% width).
- Completely eliminate modal scroll lock freezes by moving scroll-lock management to the page root.
- Achieve smooth 60fps animations in widgets by switching to GPU compositing and pausing background intervals.

**Non-Goals:**
- Replacing `@react-spring/web` or introducing third-party modal/UI libraries.
- Changing backend Supabase schemas or query behavior.
- Altering desktop layout grid proportions outside of modal and widget styling.

## Decisions

### 1. Contact Button Hover Contrast
- **Decision**: Update `.btn-primary:hover` in `src/styles/App.css` to explicitly set `color: #ffffff !important` and elevate background to `#383338`.
- **Rationale**: Overrides generic `a:hover` (`color: var(--text-color)`) without altering global link styles.
- **Alternatives Considered**: Modifying global `a:hover` in `index.css` (rejected: could unintentionally break navigation links elsewhere).

### 2. Glassmorphic Styling (15% Shader Effect)
- **Decision**: Define shared glassmorphic rules for target selectors:
  - Certifications: `.cert-btn`
  - Tech Stack: `.tech-item`
  - Resume: `.hero-btn.btn-ghost`
  - Projects: `.list-item.clickable`
  - Modal Action Buttons: `.modal-menu-item`
  Properties: `background: rgba(120, 120, 128, 0.15)` (and `rgba(255, 255, 255, 0.12)` inside dark modals), `backdrop-filter: blur(10px)`, `-webkit-backdrop-filter: blur(10px)`, and `border: 1px solid rgba(255, 255, 255, 0.18)`.
- **Rationale**: Uses native CSS backdrop-filter with hardware acceleration while keeping light/dark legibility.
- **Alternatives Considered**: SVG shader filters (rejected: overly complex, poor mobile performance compared to CSS backdrop-filter).

### 3. Modal Theme (Light Frosted Glass at 85% Opacity)
- **Decision**: Update `.modal-content` background to `rgba(255, 255, 255, 0.85)` with `backdrop-filter: blur(16px)` and `border: 1px solid rgba(0, 0, 0, 0.08)`. Keep typography crisp and dark (`.modal-title` to `#171717`, `.modal-subheader` to `rgba(60, 60, 67, 0.7)`, `.modal-desc` to `rgba(23, 23, 23, 0.85)`). Set modal tags to light glass pills (`background: rgba(120, 120, 128, 0.12)`, `color: #171717`). Set modal footer background to translucent light glass (`rgba(255, 255, 255, 0.4)`) with border-top `1px solid rgba(0, 0, 0, 0.08)`.
  Ensure `.modal-menu-item` and action buttons in modals explicitly preserve their text and icon colors on hover (e.g. `color: #171717 !important` or current contrast color), preventing global `a:hover` styles from changing them to black.
- **Rationale**: Delivers a modern light frosted aesthetic with readable contrast while fixing unwanted black text color flips on button hover.

### 4. Centralized Scroll Locking
- **Decision**: Remove `document.body.style.overflow` manipulation from `ProjectModal.tsx`. Manage scroll lock in `Home.tsx` using a single effect:
  ```tsx
  useEffect(() => {
    if (selectedProject || previewCert) {
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = '';
      };
    }
  }, [selectedProject, previewCert]);
  ```
- **Rationale**: Eliminates the race condition where overlapping mount/unmount lifecycles in `useTransition` capture stale computed styles. When both modals are null, `document.body.style.overflow` is guaranteed to revert to `''`.

### 5. Mobile Modal Ergonomics & Layout
- **Decision**: In `src/styles/App.css` under `@media (max-width: 640px)`:
  - Set `.modal-content` and `.cert-preview-card` to `width: calc(100% - 24px)` and `max-width: 520px` with `border-radius: 16px` and `max-height: 90vh`.
  - Padding: `20px 18px` in `.modal-body` and `16px 18px` in `.modal-menu`.
  - Arrange `.modal-menu` in a vertical stack (`flex-direction: column`) with full-width buttons (`width: 100%`), `min-height: 44px`, and `justify-content: center` so text and icons are cleanly aligned without clipping or truncation.
  - Image preview: optimize aspect ratio and container height (`height: 200px`) with rounded corners and clean framing.
- **Rationale**: Follows mobile touch and ergonomic best practices (44px min tap targets, full readability without button overflow, balanced screen margins).

### 6. Widget Framerate Optimization
- **Decision**:
  - In `WidgetCarousel.tsx` (`ShuffleGallery`): Replace `left`/`top` percentage animations with `transform: translate3d(x, y, 0)`:
    ```tsx
    transform: to([x, y], (px, py) => `translate3d(${px}%, ${py}%, 0)`)
    ```
  - In `WidgetCarousel.tsx`: Pause `ShuffleGallery` interval timer when `activeSlide !== 'shuffle-gallery'`.
  - In `src/styles/App.css`: Remove conflicting `transition: transform 0.8s` from `.desk-track`, allowing `@react-spring/web` full uncontested control of hardware transforms.
- **Rationale**: Offloads animation calculations entirely to the GPU compositor thread, eliminating layout re-calculations on every animation tick.

## Risks / Trade-offs

- **[Risk]** `backdrop-filter` browser support on older WebKit engines.
  → **Mitigation**: Always include `-webkit-backdrop-filter` prefix and fallback translucent background color.
- **[Risk]** Dark modal background could make existing black SVG icons in modal action buttons hard to see.
  → **Mitigation**: Update `.modal-menu-item` and its icons (`.modal-menu-icon`, `.modal-menu-back`) to use light/white fills and colors.
