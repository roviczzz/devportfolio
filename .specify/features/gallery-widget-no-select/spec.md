# Feature Spec: Gallery Widget — Disable Text & Image Selection

**Feature ID**: gallery-widget-no-select
**Branch**: `feature/gallery-widget-no-select`
**Date**: 2026-08-13

## Problem Statement

The `ShuffleGallery` component (third slide of `WidgetCarousel`) and the overall widget
container allow users to highlight text, select images via the browser's native drag
gesture, and trigger unwanted selection states during swipe interactions. This breaks
the polish expected of a professional portfolio widget.

Concretely, the following behaviors are undesirable:
1. Clicking and dragging on gallery images activates the browser's native image drag
   (ghost image follows the cursor).
2. On mobile/desktop, a long-press on gallery images shows the browser context menu with
   "save image" or triggers native image selection.
3. Swiping the carousel on desktop selects surrounding text.

## Scope

- **In scope**: `src/components/WidgetCarousel.tsx` (`ShuffleGallery` component),
  `src/styles/App.css` (`.wc-gallery`, `.wc-gallery-item`, `.wc-gallery-grid`).
- **Out of scope**: Other widgets in the carousel (TypingTest, SlidingPuzzle). The
  `.wc-container` already has `user-select: none`; that does not need to change.

## Acceptance Criteria

1. Clicking and dragging over gallery images does NOT produce a native browser drag ghost.
2. Long-pressing (mobile) on gallery images does NOT open the "save image" context menu.
3. Text-selection highlight does NOT appear anywhere within `.wc-gallery` during
   mouse-drag or swipe interactions.
4. The shuffle-on-click interaction continues to work correctly.
5. No visible layout or animation regression in the gallery grid.
6. No new TypeScript errors or ESLint warnings introduced.
