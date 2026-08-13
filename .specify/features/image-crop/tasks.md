---
description: "Task list for image-crop feature implementation"
---

# Tasks: image-crop

**Input**: Design documents from `/specs/image-crop/`

**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [x] T001 Remove `react-easy-crop` dependency from `package.json`
- [x] T002 Install `react-avatar-editor` dependency in `package.json`
- [x] T003 [P] Remove the obsolete cropping utility `src/utils/cropImage.ts`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

*(No major foundational blockings for this simple UI replacement, proceed to User Story 1 once setup is complete)*

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Replace Image Cropping Library (Priority: P1) 🏆 MVP

**Goal**: Replace `react-easy-crop` with `react-avatar-editor` to strictly use a 1:1 format, enabling only zoom and rotate for accurate rendering. Fix CSS display scaling to correctly showcase the crop.

**Independent Test**: Build and launch the portfolio locally. Navigate to the Admin UI, replace the profile photo. Crop should enforce 1:1 constraint. Upon saving, viewing the portfolio homepage should perfectly mirror the cropped framing.

### Implementation for User Story 1

- [x] T004 [US1] Rewrite `ImageCropModal.tsx` in `src/components/admin/ImageCropModal.tsx` to use `react-avatar-editor`. It should enforce `width=250, height=250, border=50` (or similar for 1:1) and include only zoom and rotation sliders. Ensure the final cropped Blob is extracted via `editor.getImageScaledToCanvas().toBlob()`.
- [x] T005 [P] [US1] Update `src/styles/App.css`. Find `.hero-profile-pic` and remove `object-position: center 15%;` (or any equivalent offset constraint) to ensure the 1:1 image scales natively inside its 139px container.
- [x] T006 [P] [US1] Inspect `src/pages/Home.tsx` and ensure the fetched optimized profile image size (if parameterized) appropriately maps around the 139px/280px range instead of causing scale distortion.

**Checkpoint**: At this point, User Story 1 should be fully functional and testable independently

---

## Phase N: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

- [x] T007 Code cleanup and refactoring: Ensure unused imports (like `getCroppedImg`) are removed from Admin panels that utilize the modal.
- [x] T008 Check UI scaling of the modal on mobile devices.
- [x] T009 Run quickstart.md validation locally.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion
- **User Stories (Phase 3+)**: All depend on Foundational phase completion
- **Polish (Final Phase)**: Depends on all desired user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational (Phase 2) - No dependencies on other stories

### Parallel Opportunities

- All Setup tasks marked [P] can run in parallel
- Once Foundational phase completes, CSS edits and UI logic checks can start in parallel (if team capacity allows).

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 3: User Story 1
3. **STOP and VALIDATE**: Test User Story 1 independently by cropping a new avatar and verifying the portfolio view.
4. Finalize Polish (Phase N) and Deploy.