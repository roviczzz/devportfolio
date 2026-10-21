# Design

## Context

See `proposal.md` for motivation. Currently, modal dialogs use full-viewport overlay elements:
- In `src/styles/App.css`, `.modal-overlay` spans the full viewport with `background: rgba(0,0,0,0.4)` and `backdrop-filter: blur(4px)`.
- In `src/components/CertPreviewModal.tsx`, the portal overlay container has `background: 'rgba(0, 0, 0, 0.5)'` and `backdropFilter: 'blur(8px)'`.

The dialog containers themselves (`.modal-content` in `src/styles/App.css` and `.cert-preview-card` in `src/components/CertPreviewModal.tsx`) define their own `background: rgba(255, 255, 255, 0.85)` and `backdrop-filter: blur(16px)`.

## Goals / Non-Goals

**Goals:**
- Eliminate blur filtering across the full viewport when modal dialogs are open, keeping background ASCII canvas, headers, and text sharp and readable.
- Maintain the semi-transparent dark dimming scrim on overlays to preserve visual hierarchy and modal focus.
- Preserve the frosted glass blur effect strictly behind the modal card containers (`.modal-content` and `.cert-preview-card`).

**Non-Goals:**
- Restyling dialog layout, typography, animations, or responsiveness.
- Modifying body scroll-locking logic or backdrop click-to-close behavior.

## Decisions

### 1. Remove backdrop-filter from overlay containers
- **Choice**: Remove `backdrop-filter: blur(4px)` and `-webkit-backdrop-filter: blur(4px)` from `.modal-overlay` in `src/styles/App.css`, and remove `backdropFilter: 'blur(8px)'` / `WebkitBackdropFilter: 'blur(8px)'` from `CertPreviewModal.tsx`.
- **Rationale**: CSS `backdrop-filter` on child dialog containers (`.modal-content` and `.cert-preview-card`) samples the content directly behind their respective bounding boxes. Removing the filter from the viewport-spanning overlay stops the outside page from being blurred while allowing the dialogs to keep their frosted glass backdrop.
- **Alternatives considered**:
  - *SVG clipping path / mask*: Heavy computational overhead and cross-browser rendering inconsistencies.
  - *Dedicated blur pseudo-element underlay*: Unnecessary complexity since `.modal-content` already possesses `backdrop-filter: blur(16px)`.

### 2. Retain dark scrim opacity on overlays
- **Choice**: Keep `background: rgba(0, 0, 0, 0.4)` on `.modal-overlay` and `background: rgba(0, 0, 0, 0.5)` on `CertPreviewModal`.
- **Rationale**: Dimming creates clear visual hierarchy and directs user attention to the active dialog without obscuring or blurring the surrounding background elements.

## Risks / Trade-offs

- **[Risk] High-contrast background elements visible outside modal** → **Mitigation**: The dark overlay dimming (`rgba(0, 0, 0, 0.4)`) provides sufficient contrast reduction without blurring, while the modal card itself uses `rgba(255, 255, 255, 0.85)` with box shadows (`0 20px 60px rgba(0, 0, 0, 0.12)`) and internal backdrop blur to ensure high contrast and readability.
