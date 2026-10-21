# Proposal

## Why

Currently, modal dialog overlays (`.modal-overlay` and `CertPreviewModal`) apply a full-viewport `backdrop-filter: blur()`, which blurs the entire page background including the ASCII art canvas, typography, and background cards outside the modal dialog. Users should be able to view the modal dialog in focus without blurring the surrounding page content outside the modal boundary, keeping the frosted glass blur effect scoped specifically behind and within the modal dialog itself.

## What Changes

- Remove full-viewport backdrop blur (`backdrop-filter: blur(4px)`) from `.modal-overlay` in `src/styles/App.css`.
- Remove full-viewport backdrop blur (`backdropFilter: 'blur(8px)'`) from `CertPreviewModal` overlay in `src/components/CertPreviewModal.tsx`.
- Maintain the semi-transparent dark dimming scrim (`rgba(0, 0, 0, 0.4)` / `rgba(0, 0, 0, 0.5)`) on modal overlays to preserve visual hierarchy and contrast.
- Ensure the frosted glass blur effect (`backdrop-filter: blur(16px)`) remains active strictly behind the modal dialog container (`.modal-content` and `.cert-preview-card`).
- Update the `project-modal` capability spec requirement to specify that backdrop blur is scoped to the modal dialog card and that the overlay does not blur the surrounding page.

## Capabilities

### New Capabilities
<!-- None -->

### Modified Capabilities
- `project-modal`: Update requirement "Project modal displays backdrop blur" to specify that the backdrop blur is applied to the modal dialog content, while the surrounding overlay does not blur the background page.

## Impact

- **UI / CSS**: `src/styles/App.css` (`.modal-overlay`), `src/components/CertPreviewModal.tsx` (overlay style).
- **Visual Presentation**: The ASCII canvas and page content surrounding active modals will remain sharp and legible under the dim scrim, rather than blurred.
- **Specifications**: `openspec/specs/project-modal/spec.md`.
