## Context

The palette is `react-cmdk` rendered in `Home.tsx`. Project items are built with `filterItems` and rendered as `CommandPalette.ListItem`. Findings in `react-cmdk`: the "Action" text is the built-in type label (`showType`, default true); the item `label` prop we currently pass is not what renders it. `CommandPalette` supports controlled `selected` / `onChangeSelected`, giving access to the keyboard-active index.

## Goals / Non-Goals

**Goals:** preview card above the list (hover and keyboard), description subtitle, "View Project" label.
**Non-Goals:** certificate previews, side-panel layout, changes to data or schema.

## Decisions

- **Layout: sticky card and heading above the list** (per issue). The projects page is a flex column: a fixed-height preview slot and the "Projects" heading pinned on top, and a scrollable project items list below (`overflow-y: auto`), so only the project items scroll and the list does not jump. Animate only transform/opacity.
- **Active project state**: control `selected` via `onChangeSelected` and map it to the project. Hover on an item calls `onChangeSelected(index)`, so hover and arrow keys write to the same index; the last input wins and arrow keys continue from the hovered item. The preview is derived from `selected` only (no separate hover state).
- **Label**: pass `showType={false}` and render a trailing "View Project" span in item children, styled in `App.css`. Rationale: `react-cmdk` has no prop to rename the type label.
- **Animation**: the card stays mounted whenever a project is active; a `useSpring` from `@react-spring/web` replays the slide/fade when the active project id changes. Do not use `useTransition` exit-before-enter, since an interrupted exit can leave the slot empty. Skip the slide when `matchMedia('(prefers-reduced-motion: reduce)')` matches.
- **Image**: first non-empty `images` entry via `getOptimizedUrl()`, `objectPosition` from `cover_position` like the project cards.
- **Touch**: no hover; preview follows the active item.
- Keep the preview in a small component within `src/components/` with types in `src/utils/types.ts` if new ones are needed.

## Risks / Trade-offs

- Dependence on `selected` index mapping: index comes from `getItemIndex` over the filtered list, so filter changes must reset/clamp the preview. Mitigation: derive project from the filtered list each render.
- Animation state must never gate rendering of the card content (a blank preview was observed with exit-before-enter transitions).
- Scrolling must be scoped to the list wrapper so the preview slot stays pinned; verify `react-cmdk` page markup allows this without breaking its own scroll/scroll-into-view of the active item.
- Card height could crowd the palette on small screens. Mitigation: cap thumbnail height and hide tags on narrow viewports.

## Open Questions

None blocking.
