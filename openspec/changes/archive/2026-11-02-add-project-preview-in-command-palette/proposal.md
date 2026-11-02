# Proposal

## Why

Issue #5: project entries in the command palette show only a title and role, so visitors can't tell what a project looks like before opening it. The trailing "Action" text is generic and uninformative. Surfacing the cover, short description and a clear "View Project" call to action makes the palette a faster way to browse work.

## What Changes

- Add a preview card and the "Projects" section heading pinned at the top of the palette (only the project items list scrolls) that follows the hovered or keyboard-active project, showing cover thumbnail, title, short description and tags. Hover makes the item active and overrides the arrow-key selection.
- Show the project's short description (`desc`) instead of `role` as the item subtitle.
- Replace the trailing "Action" type label on project items with "View Project".
- Preview animates with `@react-spring/web`, honors `prefers-reduced-motion`, and follows the active item on touch devices.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `command-palette`: project item label becomes "View Project", subtitle is the short description, and a hover/active preview card is added.

## Impact

- `src/pages/Home.tsx`: project items, controlled `selected` state on the palette, preview card.
- `src/styles/App.css`: preview card and trailing label styles.
- Reuses `getOptimizedUrl()` and the existing `cover_position` handling. No schema, dependency or data-fetch changes.
- Out of scope: certification items, and admin changes.
