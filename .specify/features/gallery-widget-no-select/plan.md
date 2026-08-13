# Implementation Plan: Gallery Widget — Disable Text & Image Selection

**Branch**: `feature/gallery-widget-no-select` | **Date**: 2026-08-13 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `.specify/features/gallery-widget-no-select/spec.md`

## Summary

The `ShuffleGallery` widget (third slide of `WidgetCarousel`) allows users to highlight
images and trigger the browser's native drag/context-menu behavior during interaction.
The fix applies CSS properties and HTML attributes to fully suppress selection, drag,
and callout behavior — with zero new dependencies and no state changes.

## Technical Context

**Language/Version**: TypeScript 5.9 (strict mode), React 19

**Primary Dependencies**: react-spring (animated.img), @use-gesture/react (drag), Vite 8

**Storage**: N/A

**Testing**: No test framework configured yet (see constitution TODO). Manual validation
per `quickstart.md`.

**Target Platform**: Web (Chrome, Firefox, Safari desktop + iOS Safari mobile)

**Project Type**: Frontend web application (React + Vite SPA)

**Performance Goals**: No measurable impact — CSS-only additions + two JSX attributes.

**Constraints**: Must not break the shuffle-on-click interaction. Must not introduce
any TypeScript errors or ESLint warnings.

**Scale/Scope**: Two files changed: `WidgetCarousel.tsx` (ShuffleGallery section) and
`App.css` (.wc-gallery-item rule).

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Gate | Status | Notes |
|---|---|---|
| I. Code Quality — TypeScript strict, no `any` | PASS | No new TypeScript; JSX attributes are typed |
| I. Code Quality — ESLint zero errors | PASS | No new lint-violating patterns |
| I. Code Quality — No dead code | PASS | Only additions; no removals |
| II. Testing Standards | DEFERRED | No test framework configured; manual validation covers this feature |
| III. UX Consistency — no selection in interactive widgets | PASS | This change enforces the principle |
| IV. Performance — no bundle size impact | PASS | CSS properties + HTML attributes; no new imports |

No violations requiring justification.

## Project Structure

### Documentation (this feature)

```text
.specify/features/gallery-widget-no-select/
├── plan.md          # This file
├── spec.md          # Feature specification
├── research.md      # Phase 0 output
├── data-model.md    # Phase 1 output
├── quickstart.md    # Phase 1 output
└── tasks.md         # Phase 2 output (/speckit.tasks — NOT created by /speckit.plan)
```

### Source Code (repository root)

```text
src/
├── components/
│   └── WidgetCarousel.tsx    # ShuffleGallery: add draggable={false}, onContextMenu handler
└── styles/
    └── App.css               # .wc-gallery-item: add CSS selection/drag suppression rules
```

**Structure Decision**: Single-project web app. Only two files require modification.
No new files, no new directories.

## Complexity Tracking

No constitution violations. No complexity justification required.
