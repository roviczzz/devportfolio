# Proposal

## Why

The portfolio's visual polish and usability suffer from several UI and performance issues: the "Contact Me" button text becomes unreadable on hover due to overlapping dark text colors; buttons and list items across certifications, tech stack, resume, and projects lack visual depth and tactile distinction; modal windows use a stark light style that clashes with dark aesthetics and take up too much screen real estate on mobile devices; rapid modal interactions trigger a race condition that locks page scrolling; and interactive widgets suffer from dropped frames and layout thrashing during animations. Addressing these issues now elevates aesthetic quality and guarantees smooth interactivity.

## What Changes

- Fix "Contact Me" button hover state to ensure high-contrast, readable white text and an elevated hover background.
- Apply a 15% glassmorphic shader effect (translucent backdrop blur, subtle borders, and specular surface highlights) to interactive elements across certifications (`.cert-btn`), tech stack (`.tech-item`), resume (`.hero-btn.btn-ghost`), project cards (`.list-item.clickable`), and modal action buttons (`.modal-menu-item`).
- Update modal appearance to use a light-mode frosted glass background (`rgba(255, 255, 255, 0.85)`) with `backdrop-filter: blur(16px)`, clean subtle borders, readable dark typography, and hover states on modal action buttons that prevent text/icons from turning black.
- Resolve modal scroll-locking bugs by decoupling body overflow manipulation from individual modal instances and managing scroll lock centrally at the page level.
- Scale mobile modal sizing to comfortable card dimensions (`width: calc(100% - 24px)`, `max-width: 520px`) with vertical touch-target buttons (min 44px height) to eliminate horizontal clipping and cramped layouts.
- Improve widget framerate by switching layout-based animations (`left`/`top`) in `ShuffleGallery` to GPU-accelerated CSS `transform: translate3d()`, pausing background slide timers when inactive, and removing conflicting CSS transitions on carousel tracks.

## Capabilities

### New Capabilities
- `modal-dialogs`: Covers modal presentation (light frosted glass background), mobile card scaling (`calc(100% - 24px)` width, max 520px) with touch-friendly vertical action buttons, robust page scroll-locking lifecycle management, and non-black button hover contrast.
- `glassmorphic-styling`: Covers the 15% glassmorphism shader effect across certifications, tech stack items, resume button, project cards, and modal actions, including high-contrast hover readability on primary buttons.
- `widget-performance`: Covers high-framerate GPU-accelerated animations and lifecycle timer management across portfolio widgets.

### Modified Capabilities
<!-- None -->

## Impact

- Code: `src/pages/Home.tsx`, `src/components/ProjectModal.tsx`, `src/components/CertPreviewModal.tsx`, `src/components/WidgetCarousel.tsx`, `src/components/DeskCarousel.tsx`, `src/styles/App.css`, `src/styles/index.css`.
- APIs/Dependencies: No new runtime dependencies needed; leverages existing `@react-spring/web` and browser CSS capabilities.
- Accessibility & UX: Improves contrast on buttons and modals, prevents background scroll freezing, and delivers smooth 60fps animations.
