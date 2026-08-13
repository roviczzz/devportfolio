# Research: Gallery Widget — Disable Text & Image Selection

## Overview

All unknowns from the Technical Context are resolved. This is a pure CSS/HTML attribute
change with no new dependencies.

---

## Decision 1: Suppress native image drag

**Decision:** Add `draggable="false"` as a JSX attribute to every `<animated.img>` in
`ShuffleGallery`, combined with `pointer-events: none` on the overlay hidden `<img>`
elements.

**Rationale:** The HTML `draggable="false"` attribute is the canonical, cross-browser
way to prevent the browser from initiating a native drag-and-drop on an `<img>` element.
It works in Chrome, Firefox, and Safari without any JavaScript event handler.
`user-drag: none` (a webkit extension) is deprecated and not needed when `draggable` is
set directly on the element.

**Alternatives considered:**
- CSS `user-drag: none` — non-standard, only partially supported in old WebKit builds;
  `draggable="false"` is the current standard.
- `onDragStart={(e) => e.preventDefault()}` event handler — works, but introduces
  imperative event wiring for something declarative HTML solves cleanly.

---

## Decision 2: Suppress context menu on long-press (mobile)

**Decision:** Add `onContextMenu={(e) => e.preventDefault()}` to each `<animated.img>`,
plus the CSS rule `-webkit-touch-callout: none` on `.wc-gallery-item`.

**Rationale:** On iOS Safari, long-pressing an `<img>` shows a native callout sheet
with "Save to Photos". The CSS property `-webkit-touch-callout: none` disables this.
The `onContextMenu` handler covers desktop right-click as well, keeping the widget
clean. Both must be applied together for cross-platform coverage.

**Alternatives considered:**
- CSS `touch-action: none` on the item — prevents scroll/pan but does not suppress
  the callout sheet; it's already set at the container level for drag handling.
- `pointer-events: none` on images — would prevent the shuffle-on-click interaction
  from working on the image surface; not suitable.

---

## Decision 3: Guarantee no text selection highlight in the widget

**Decision:** The `.wc-container` already has `user-select: none`. Confirm `.wc-gallery`
also has `user-select: none` + `-webkit-user-select: none` (already present in
`App.css:1010–1011`). Add `-webkit-user-select: none` explicitly to `.wc-gallery-item`
as belt-and-suspenders since images inside absolutely-positioned animated containers
can escape the parent's user-select scope in some WebKit builds.

**Rationale:** `user-select: none` is inherited in modern browsers, but `-webkit-user-select`
inheritance is inconsistent in older Safari/WebKit. Explicit declaration on `.wc-gallery-item`
eliminates the edge case.

**Alternatives considered:**
- Rely solely on the `.wc-container` declaration — insufficient for animated absolute
  children in older WebKit.

---

## Summary of Changes Required

| File | Change |
|---|---|
| `src/styles/App.css` | Add `-webkit-touch-callout: none` and `-webkit-user-select: none` to `.wc-gallery-item` |
| `src/components/WidgetCarousel.tsx` | Add `draggable={false}` and `onContextMenu={(e) => e.preventDefault()}` to `<animated.img>` in `ShuffleGallery` |

No new dependencies. No new components. No state changes.
