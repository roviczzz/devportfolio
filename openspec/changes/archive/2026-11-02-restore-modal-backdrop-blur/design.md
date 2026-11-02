# Design

## Context

See `proposal.md` for background and motivation.
Currently, `.modal-overlay` in `src/styles/App.css` provides a fixed overlay with `background: rgba(0, 0, 0, 0.4)` without backdrop blur. Inside the modal, `.modal-content` has `isolation: isolate; overflow: hidden;` and delegates backdrop blur and translucent background to `.modal-content::before`. Similarly, `CertPreviewModal` in `src/components/CertPreviewModal.tsx` uses an overlay container without backdrop blur.

## Goals / Non-Goals

**Goals:**
- Restore subtle backdrop blur (`backdrop-filter: blur(4px); -webkit-backdrop-filter: blur(4px);`) to `.modal-overlay` in `src/styles/App.css`.
- Ensure certificate preview overlay (`CertPreviewModal.tsx`) also includes `backdrop-filter: blur(4px)` and `-webkit-backdrop-filter: blur(4px)`.
- Ensure `.modal-content` and `.cert-preview-card` keep their frosted glass styling without breaking layer compositing across modern Chromium, WebKit, and Firefox browsers.

**Non-Goals:**
- Reworking `@react-spring/web` animations or modifying modal interaction logic.
- Altering modal dimensions, mobile stacking layouts, or touch target sizing.

## Decisions

### 1. Add `backdrop-filter: blur(4px)` to `.modal-overlay` and `CertPreviewModal` overlay
- **Decision**: Update `.modal-overlay` in `src/styles/App.css` and the outer overlay element in `src/components/CertPreviewModal.tsx` to include `backdrop-filter: blur(4px); -webkit-backdrop-filter: blur(4px);`.
- **Rationale**: Recreates the frosted background depth shown in the approved local design (Image 1) and ensures consistent aesthetic treatment for all modal dialogs.
- **Alternatives Considered**: 
  - *Keep overlay completely unblurred and blur only the dialog card*: Rejected because the dialog card alone in Chromium compositing creates a flat white boundary when nested with active transforms.

### 2. Verify `.modal-content` and `.cert-preview-card` frosted blur compatibility
- **Decision**: Keep `.modal-content::before` and `.cert-preview-card::before` with `backdrop-filter: blur(16px)` and `-webkit-backdrop-filter: blur(16px)` while ensuring the overlay's blur smoothly composites behind them.
- **Rationale**: Preserves the Firefox WebRender fix implemented in change `fix-firefox-modal-blur` while allowing Chromium and WebKit to composite both blur stages cleanly.

## Risks / Trade-offs

- **[Risk]** Safari / WebKit performance impact when compositing nested `backdrop-filter` elements.
  - *Mitigation*: The overlay blur is kept lightweight at 4px, which is hardware-accelerated and smooth on modern mobile and desktop engines. Always include `-webkit-backdrop-filter`.
- **[Risk]** Older browsers without `backdrop-filter` support.
  - *Mitigation*: Both `.modal-overlay` (`rgba(0, 0, 0, 0.4)`) and dialog backgrounds (`rgba(255, 255, 255, 0.85)`) retain solid fallback translucent background colors that provide clear contrast even if blur is not supported.
