# Quickstart Validation Guide: Gallery Widget — Disable Text & Image Selection

## Prerequisites

- Node.js ≥ 18, npm installed
- Dev server running: `npm run dev` (Vite, default port 5173)
- A modern browser (Chrome or Safari recommended for testing both code paths)

## Setup

```bash
npm install       # if not already done
npm run dev
```

Navigate to `http://localhost:5173` and scroll to the Widget Carousel on the home page.
Swipe or click the dots to reach the **third slide** (the photo grid / Shuffle Gallery).

---

## Validation Scenarios

### Scenario 1: No native image drag ghost (desktop)

**Steps:**
1. Open the Shuffle Gallery slide.
2. Click and hold on any gallery image, then drag the mouse across the widget.

**Expected outcome:** No semi-transparent ghost image follows the cursor. The cursor
stays as a pointer (or the container's default) — not a drag cursor.

**Failure indicator:** A faded image thumbnail follows the mouse, indicating the browser
initiated a native HTML drag.

---

### Scenario 2: No text/image selection highlight (desktop)

**Steps:**
1. Click and drag from within the gallery image area across the widget boundary.

**Expected outcome:** No blue text-selection highlight appears anywhere in or around the
gallery widget.

**Failure indicator:** A selection rectangle or highlighted region appears over the images
or surrounding text.

---

### Scenario 3: No long-press callout (iOS Safari — manual test)

**Steps:**
1. Open the portfolio on an iPhone/iPad in Safari.
2. Navigate to the Shuffle Gallery slide.
3. Long-press on any gallery image for ~1 second.

**Expected outcome:** No iOS callout sheet ("Save to Photos", "Copy", "Share") appears.

**Failure indicator:** The callout sheet appears.

---

### Scenario 4: No right-click context menu on images (desktop)

**Steps:**
1. Right-click directly on any gallery image in the Shuffle Gallery.

**Expected outcome:** No browser context menu appears (or the menu appears but without
image-specific items — behavior may vary per browser policy; blocking `contextmenu` event
prevents the default menu).

**Failure indicator:** Browser context menu with "Save Image As..." appears.

---

### Scenario 5: Shuffle interaction still works

**Steps:**
1. Click anywhere within the Shuffle Gallery widget.

**Expected outcome:** The images animate to a new random arrangement.

**Failure indicator:** Click has no effect; images do not shuffle.

---

## Quality Gate Commands

```bash
npm run lint    # Must produce zero warnings, zero errors
npm run build   # Must complete with zero TypeScript errors
```

See `research.md` for the exact CSS and JSX changes required to pass all scenarios.
See `data-model.md` for the attribute/property specification.
