# Tasks: Gallery Widget — Disable Text & Image Selection

**Input**: Design documents from `.specify/features/gallery-widget-no-select/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, quickstart.md

**Organization**: Single user story. No foundational blocking prerequisites. All implementation tasks are in Phase 2 (the feature phase). Polish in Phase 3.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies between them)
- **[US1]**: Gallery widget — disable text & image selection
- Include exact file paths in all descriptions

---

## Phase 1: Setup

**Purpose**: Confirm the working branch is clean and the dev server is reachable.

- [x] T001 Verify `npm run lint` passes with zero warnings on the current branch before making changes
- [x] T002 Verify `npm run build` succeeds with zero TypeScript errors before making changes

---

## Phase 2: User Story 1 — Disable Text & Image Selection in ShuffleGallery (Priority: P1) — MVP

**Goal**: Users cannot highlight, drag, or trigger the browser context menu on images
inside the ShuffleGallery widget. The shuffle-on-click interaction remains fully intact.

**Independent Test**: Follow all five scenarios in `quickstart.md`:
1. No native image drag ghost on desktop
2. No text/image selection highlight during mouse-drag
3. No iOS long-press callout sheet (manual device test)
4. No right-click context menu on gallery images
5. Shuffle-on-click still fires correctly

### Implementation for User Story 1

- [x] T003 [P] [US1] Add `-webkit-touch-callout: none`, `-webkit-user-select: none`, and `user-select: none` to `.wc-gallery-item` rule in `src/styles/App.css`
- [x] T004 [P] [US1] Add `draggable={false}` and `onContextMenu={(e) => e.preventDefault()}` to every `<animated.img>` element inside `ShuffleGallery` in `src/components/WidgetCarousel.tsx`

**Checkpoint**: After T003 and T004, run all five quickstart.md scenarios manually.
The gallery must pass all five before proceeding.

---

## Phase 3: Polish & Cross-Cutting Concerns

**Purpose**: Quality gate verification and cleanup.

- [x] T005 Run `npm run lint` in repo root — must produce zero warnings and zero errors
- [x] T006 Run `npm run build` in repo root — must complete with zero TypeScript errors
- [ ] T007 [P] Cross-browser smoke test: open Shuffle Gallery in Chrome, Firefox, and Safari and re-run Scenario 1 (drag) and Scenario 2 (selection) from `quickstart.md`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately
- **User Story 1 (Phase 2)**: Depends on Phase 1 confirming a clean baseline
- **Polish (Phase 3)**: Depends on Phase 2 checkpoint passing

### User Story Dependencies

- **US1**: No dependencies on other user stories. Fully self-contained.

### Within User Story 1

- T003 and T004 touch different files (`App.css` vs `WidgetCarousel.tsx`) — they can run in parallel
- Both must be complete before the checkpoint validation

### Parallel Opportunities

- T003 and T004 are marked `[P]` — they can be executed simultaneously by different agents or sequentially in either order

---

## Parallel Example: User Story 1

```bash
# T003 and T004 can be done in any order or simultaneously (different files):
Task: "Add CSS properties to .wc-gallery-item in src/styles/App.css"
Task: "Add draggable={false} and onContextMenu to <animated.img> in src/components/WidgetCarousel.tsx"
```

---

## Implementation Strategy

### MVP (User Story 1 Only)

1. Complete Phase 1: confirm clean baseline
2. Complete Phase 2: apply T003 and T004
3. Validate all five quickstart.md scenarios
4. Run Phase 3 quality gates
5. Done — this is the entire feature

### No incremental delivery needed

This is a single atomic change. Both T003 and T004 must be applied together for full
coverage (CSS alone suppresses selection but not native drag; JSX attributes alone suppress
drag but not iOS callout without `-webkit-touch-callout`).

---

## Notes

- No new dependencies introduced
- No state changes — purely declarative CSS + HTML attribute additions
- `onContextMenu={(e) => e.preventDefault()}` does NOT need `e.stopPropagation()` since
  context menu events do not bubble to trigger the shuffle `onClick`
- The hidden `<img>` elements in `ShuffleGallery` (inside `aria-hidden` div) do not need
  `draggable={false}` since they are display:none and cannot be interacted with
- Commit message suggestion: `fix: suppress image drag, selection, and callout in ShuffleGallery`
