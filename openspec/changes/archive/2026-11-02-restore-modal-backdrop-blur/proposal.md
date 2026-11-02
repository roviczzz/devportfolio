# Proposal

## Why

In recent updates, backdrop blur was removed from the full modal overlay (`.modal-overlay`), while the dialog blur was moved to a `.modal-content::before` pseudo-element with `isolation: isolate` and `overflow: hidden`. In deployed production browsers (Chromium and WebKit), this broke backdrop blur compositing against underlying page elements, rendering the modal dialog background flat and opaque while the surrounding page outside the modal lost its depth and blur. Restoring backdrop blur to the modal overlay aligns the deployed user experience with the intended frosted glass design aesthetic.

## What Changes

- Re-introduce subtle backdrop blur filter (`backdrop-filter: blur(4px); -webkit-backdrop-filter: blur(4px);`) to `.modal-overlay` in `src/styles/App.css`.
- Restore modal dialog backdrop blur styling directly or ensure clean layer compositing across modern browsers without breaking Firefox WebRender compatibility.
- Ensure certificate preview overlay (`CertPreviewModal`) retains consistent backdrop blur styling across desktop and mobile screens.

## Capabilities

### New Capabilities
<!-- None -->

### Modified Capabilities
- `modal-dialogs`: Updates overlay presentation requirements to specify backdrop blur on the viewport overlay container (`.modal-overlay`), ensuring consistent frosted glass depth across all supported browsers.

## Impact

- `src/styles/App.css`: `.modal-overlay` and `.modal-content` styling.
- `src/components/CertPreviewModal.tsx`: overlay backdrop filter styling.
- No database, API, or breaking functional changes.
