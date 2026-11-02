# Proposal

## Why

In Firefox (Gecko), the project modal dialog card fails to render the frosted glass blur effect (`backdrop-filter: blur(16px)`), leaving the dialog background flat and transparent while Chromium-based browsers render it correctly. This occurs because `@react-spring/web` applies active CSS `transform` properties (`translateY(...) scale(...)`) directly to `.modal-content`, which conflicts with Firefox WebRender's handling of `backdrop-filter` on transformed containers.

## What Changes

- Decouple the frosted glass backdrop filter and translucent styling from the transformed `.modal-content` element by delegating backdrop blur to a dedicated background layer or pseudo-element (`.modal-content::before`), ensuring Firefox renders the blur effect without transform interference.
- Preserve the existing spring physics animation (`translateY` + `scale` transition) on the container without degrading animation performance or layout dimensions across Chromium, Firefox, Safari, and mobile browsers.
- Ensure cross-browser parity for `modal-dialogs` and `project-modal` visual specifications (Option B: frosted glass modal card with unblurred dimmed backdrop overlay).

## Capabilities

### New Capabilities
<!-- None -->

### Modified Capabilities
- `project-modal`: Clarify that the modal dialog's backdrop blur rendering MUST remain active across all supported browsers including Firefox (Gecko), independent of container spring transition transforms.

## Impact

- `src/styles/App.css`: Update `.modal-content` and introduce pseudo-element (`::before`) or background surface styling for backdrop blur and translucent background.
- `src/components/ProjectModal.tsx`: Verify DOM structure and spring style bindings integrate cleanly with the decoupled backdrop filter layer.
- `src/components/CertPreviewModal.tsx`: Audit for identical transform/backdrop-filter patterns to maintain styling parity across modals.
