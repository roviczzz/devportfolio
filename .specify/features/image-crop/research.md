# Research: Image Cropping Replacement

## Needs Clarification
- The user asked to "replace react-image-crop" but the project is actually using `react-easy-crop`. The issue is that the cropped output doesn't match the displayed image accurately on the webpage. 
- Goal: Find a library that strictly enforces a 1:1 aspect ratio, only supports zoom and rotate, and guarantees what you see in the crop modal is exactly what gets uploaded.

## Decision: Replace `react-easy-crop` with `react-avatar-editor`
- **Rationale**: `react-avatar-editor` uses a standard `<canvas>` element for rendering the image in the editor. When extracting the final image, you simply read the canvas directly (using `getImageScaledToCanvas()` or `getImage()`). This guarantees 100% fidelity between what the user sees in the editor and what is uploaded to Supabase. It also natively supports exact 1:1 rendering, zooming, and rotating, matching the strict requirements from the user.
- **Alternatives considered**:
  - `react-cropper` (Cropper.js wrapper): Very powerful but can be heavy. Overkill for just zoom/rotate and 1:1 crop.
  - Custom Canvas Implementation: Harder to implement pinch-to-zoom and drag interactions cleanly. `react-avatar-editor` handles all interactions gracefully.

## Technical Plan
- Remove `react-easy-crop` from `package.json`.
- Add `react-avatar-editor` to the project.
- Rewrite `ImageCropModal.tsx` to use `react-avatar-editor`.
- Fix the CSS in `App.css` (specifically `.hero-profile-pic`) by removing offsets like `object-position: center 15%` to ensure it renders exactly what the user cropped.
- Remove the external `utils/cropImage.ts` file since `react-avatar-editor` provides a built-in method to extract the cropped canvas blob directly, ensuring zero discrepancy.