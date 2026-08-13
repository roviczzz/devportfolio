# Implementation Plan: image-crop

**Branch**: `image-crop` | **Date**: 2026-08-13 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/image-crop/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command; its definition describes the execution workflow.

## Summary

Ensure the cropped portfolio photo displays accurately without zooming in. This involves removing the hardcoded CSS offset `object-position: center 15%;` that skews the display of the 1:1 user-cropped avatar and ensuring the requested dimensions map accurately to the 139px component.

## Technical Context

**Language/Version**: TypeScript, React

**Primary Dependencies**: `react-easy-crop`, `@react-spring/web`

**Storage**: Supabase Storage (`portfolio-assets`)

**Testing**: N/A (UI / CSS fix)

**Target Platform**: Web browsers

**Project Type**: Web Application

**Performance Goals**: Maintain fast LCP with optimized image dimensions from Supabase

**Constraints**: Image must perfectly fit a 139px by 139px container

**Scale/Scope**: CSS update and minor TSX parameter tuning

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- [x] Code Quality (Principle I): CSS update adheres to standard class-based styling.
- [x] Testing (Principle II): UI update is straightforward. Existing snapshot/behavioral logic remains intact.
- [x] UX Consistency (Principle III): Profile picture sizing matches tokenized/consistent UI sizing (139px).
- [x] Performance (Principle IV): Eliminating image offsets while maintaining Supabase image optimization parameters preserves LCP. 

## Project Structure

### Documentation (this feature)

```text
specs/image-crop/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
├── contracts/           # Phase 1 output (/speckit.plan command)
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)

```text
src/
├── components/
│   └── admin/
├── pages/
├── styles/
└── utils/
```

**Structure Decision**: Single project layout matching existing Vite/React configuration.

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

N/A
