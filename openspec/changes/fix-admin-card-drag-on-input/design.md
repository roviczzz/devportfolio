# Design

## Context

See `proposal.md` for motivation.

When list items are dragged in the admin panel:
1. The browser's native drag ghost must follow the cursor as a solid, complete, opaque preview.
2. In the list flow, rendering a dashed blue placeholder container at the origin caused visual collisions when neighboring items animated with `translateY` across that slot. Removing the blue container and setting `opacity: 0` on `isDragging` allows neighboring items to slide cleanly into the vacated gap.

## Goals / Non-Goals

**Goals:**
- Floating drag ghost following the cursor must display the full, solid (100% opaque) card preview with surface background.
- Dragged slot in the list must render with `opacity: 0` without an artificial blue container, allowing neighboring items to shift smoothly into place.
- Consistent, clean implementation across all 6 reorderable admin tabs.

**Non-Goals:**
- Introducing third-party drag-and-drop libraries.
- Changing public-facing portfolio card interactions or styles.
- Altering collapsible form layout.

## Decisions

### Decision 1: Explicit drag ghost capture with `setDragImage`

**Choice:** In `onDragStart(e)`, locate the card's inner `.admin-item-row` (or `.admin-category-header`) element and pass it to `e.dataTransfer.setDragImage(row, 24, 24)`.
- Guarantees the floating ghost is solid, opaque, and fully rendered across all desktop browsers.
- Timing: Call `setTimeout(() => setDraggedIdx(i), 0)` so state updates on the next event loop tick after snapshot capture.

### Decision 2: Remove origin blue container and use clean `opacity: 0`

**Choice:** Remove the blue dashed container placeholder and restore `opacity: 0` on `isDragging`.
- Because the snapshot was already captured on tick 0, setting `opacity: 0` on tick 1 hides the in-list card at its origin without affecting the floating cursor ghost.
- Neighboring items shift smoothly into the gap with `translateY` without overlapping any visible placeholder container or duplicate text.

## Risks / Trade-offs

- **[Risk]** Fast mouse movement might trigger dragend before tick 1.
  - **Mitigation:** Window `dragend` listener reliably resets `draggedIdx` and `hoveredIdx` to null.
