# Data Model: Gallery Widget — Disable Text & Image Selection

## Overview

This feature involves no data schema changes, no new entities, no state additions, and
no API contracts. The change is entirely presentational (CSS properties + HTML attributes).

## Affected Surface

| Surface | Type | Change |
|---|---|---|
| `ShuffleGallery` component | React component | Attribute additions on `<animated.img>` |
| `.wc-gallery-item` CSS class | Stylesheet rule | Property additions |

## Component State — No Change

`ShuffleGallery` manages:
- `positions: number[]` — current shuffle order (no change)
- `intervalRef` — auto-shuffle timer (no change)
- `springs` — react-spring animated x/y values (no change)

No new state fields are introduced. The `draggable` attribute and `onContextMenu`
handler are static/stateless.

## CSS Property Model

### `.wc-gallery-item` — additions

| Property | Value | Purpose |
|---|---|---|
| `-webkit-touch-callout` | `none` | Suppress iOS long-press callout sheet |
| `-webkit-user-select` | `none` | Explicit non-inherit fallback for older WebKit |
| `user-select` | `none` | Standard text/image selection suppression |
| `user-drag` | `none` | Legacy WebKit alias (belt-and-suspenders) |

### `<animated.img>` JSX attributes — additions

| Attribute | Value | Purpose |
|---|---|---|
| `draggable` | `false` | Disable browser-native image drag ghost |
| `onContextMenu` | `(e) => e.preventDefault()` | Suppress right-click / long-press context menu |

## Validation Rules

- `draggable={false}` MUST be applied to every `<animated.img>` in `ShuffleGallery`
  (there are `images.length` items, currently 6).
- The CSS additions MUST NOT remove any existing properties from `.wc-gallery-item`.
- The `onContextMenu` handler MUST call `e.stopPropagation()` only if context-menu
  events need to be blocked from reaching the `.wc-gallery` click handler — evaluate
  during implementation (likely not needed since context menus don't trigger `onClick`).

## State Transitions

No state transitions are added or modified.
