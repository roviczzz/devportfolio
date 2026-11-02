# Design

## Context

See `proposal.md` for motivation. Currently in `src/styles/App.css`, `.modal-content` declares:
```css
.modal-content {
  background: rgba(255, 255, 255, 0.85);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  /* ... */
}
```
In `ProjectModal.tsx`, `<animated.div className="modal-content" style={style}>` applies `@react-spring/web` animations which continuously calculate inline CSS transforms (`translateY(...) scale(...)`). In Firefox Gecko/WebRender, combining `backdrop-filter` with active CSS `transform` on the same element prevents the compositor from calculating or rendering the backdrop sampling layer, rendering the background completely unblurred.

## Goals / Non-Goals

**Goals:**
- Ensure the frosted glass blur (`backdrop-filter: blur(16px)`) renders consistently behind the modal dialog in Firefox while maintaining identical rendering in Chromium and WebKit.
- Retain the entrance and exit spring transition physics (`translateY` + `scale`).
- Prevent any blur from leaking onto the outside full-screen overlay (adhering strictly to Option B).

**Non-Goals:**
- Blurring the entire viewport background overlay (`.modal-overlay`).
- Rewriting `@react-spring/web` transition hooks into CSS-only animations.

## Decisions

### 1. Decouple `backdrop-filter` from the transformed container via pseudo-element (`.modal-content::before`)

- **Choice**: Apply `backdrop-filter: blur(16px)` and `-webkit-backdrop-filter: blur(16px)` along with `background: rgba(255, 255, 255, 0.85)` to `.modal-content::before` positioned absolutely with `inset: 0`, `border-radius: inherit`, `z-index: -1`, and `pointer-events: none`. Remove `backdrop-filter` directly from `.modal-content`.
- **Rationale**: Firefox WebRender isolates pseudo-element backdrops cleanly even when the host element participates in a transform matrix, bypassing the known Gecko compositor bug where an element cannot filter its own backdrop when holding a non-identity transform.
- **Alternatives considered**:
  - *Clearing `transform` on transition rest*: Once the spring enters `scale(1) translateY(0px)`, setting `transform: none`. Discarded because exit transitions and active drag or spring states would still drop the blur during animation.
  - *Adding an extra DOM wrapper inside `ProjectModal.tsx`*: Works, but modifying pure CSS with `::before` is cleaner, requires zero JSX DOM restructuring, and automatically fixes any other instances sharing `.modal-content` (such as `AdminTechStack.tsx` delete modal and `CertPreviewModal.tsx` if applicable).

### 2. Isolate modal content stacking order
- **Choice**: Add `position: relative` and `isolation: isolate` to `.modal-content`, and set `z-index: 0` (or `z-index: 1` on child elements) so `::before` at `z-index: -1` is guaranteed to sit directly behind modal images and text without obstructing interaction.
- **Rationale**: Prevents pseudo-elements from bleeding beneath the parent `.modal-overlay`.

## Risks / Trade-offs

- **[Risk]** Safari or older WebKit rendering artifacts with nested pseudo-element `backdrop-filter`.
  - *Mitigation*: Ensure `-webkit-backdrop-filter: blur(16px)` is kept alongside standard `backdrop-filter`. Test across existing test suite and verify visual tree structure.
- **[Risk]** Mobile modal drawer responsive layout quirks.
  - *Mitigation*: `.modal-content` already has `border-radius` and `overflow: hidden`, so `::before` with `inset: 0` and `border-radius: inherit` adheres strictly to mobile media queries without extra overrides.
