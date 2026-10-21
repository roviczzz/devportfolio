# Tasks

## 1. Modal Overlay Blur Removal

- [x] 1.1 Remove `backdrop-filter: blur(4px)` and `-webkit-backdrop-filter: blur(4px)` from `.modal-overlay` in `src/styles/App.css`, verifying that `background: rgba(0,0,0,0.4)` remains intact and `.modal-content` retains `backdrop-filter: blur(16px)`.
- [x] 1.2 Remove `backdropFilter: 'blur(8px)'` and `WebkitBackdropFilter: 'blur(8px)'` from the overlay wrapper in `src/components/CertPreviewModal.tsx`, verifying `background: 'rgba(0, 0, 0, 0.5)'` remains intact and `.cert-preview-card` retains `backdropFilter: 'blur(16px)'`.

## 2. Quality & Build Verification

- [x] 2.1 Run `npm test` and `npm run lint` to verify that unit tests pass and formatting/lint checks remain green.
- [x] 2.2 Run `npm run build` to verify clean TypeScript compilation and Vite production build.
