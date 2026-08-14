---

description: "Task list template for feature implementation"
---

# Tasks: Edit Category Name

**Input**: Design documents from `.specify/specs/001-edit-category-name/`

**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/tech-category-rename.md, quickstart.md

**Tests**: Not requested for this feature — automated tests were explicitly deferred by user decision. Validation is manual via [quickstart.md](quickstart.md).

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- **Single project**: `src/`, `tests/` at repository root
- This feature is contained in one file: `src/pages/admin/AdminTechStack.tsx`

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Verify baseline environment; this feature adds no dependencies and no new files.

- [x] T001 Verify environment baseline: run `npm install` (dependencies current), then `npm run lint` and `npm run build` and confirm both pass BEFORE making changes. Confirm no new dependencies are required (feature uses existing `@fortawesome/free-solid-svg-icons`, `@supabase/supabase-js`, react-spring).

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Shared logic both user stories build on.

- [x] T002 Add a pure category-name normalization helper in src/pages/admin/AdminTechStack.tsx: `normalizeCategoryName(name)` trims whitespace and lowercases; `findCategoryByName(categories, name, excludeName?)` returns a category whose normalized name matches, optionally excluding one category. Used by the rename flow and validation to keep comparisons case-insensitive (contract: duplicate rejection is case-insensitive).

**Checkpoint**: Foundation ready - user story implementation can now begin.

---

## Phase 3: User Story 1 - Rename an existing category (Priority: P1) - MVP

**Goal**: Admin can rename a DB-backed category inline; every `tech_stack` item referencing the old name follows to the new name, and the change is reflected on the public tech stack section.

**Independent Test**: Rename `Frontend` → `Front-end` on the Tech Stack admin page. Expect success toast, header shows new name, all items remain grouped under it, and the public site shows the category under the new name with identical items/order.

### Implementation for User Story 1

- [x] T003 [US1] Add rename state to the AdminTechStack component in src/pages/admin/AdminTechStack.tsx: `editingCategory: string | null` (category name being edited) and `categoryDraft: string` (draft name), initialized empty.
- [x] T004 [US1] Import `faPen` from `@fortawesome/free-solid-svg-icons` and add a pencil edit affordance in the category header (CategoryGroup) in src/pages/admin/AdminTechStack.tsx, placed next to the existing drag/delete controls. Only render it for DB-backed categories (`catObj` exists) — matches existing delete/reorder behavior.
- [x] T005 [US1] Render inline edit mode in the category header in src/pages/admin/AdminTechStack.tsx: when `editingCategory` matches the category name, replace the header title with an input (class `admin-input`) prefilled with the current name plus Save (class `admin-btn admin-btn-primary`) and Cancel (class `admin-btn`) buttons; suppress drag affordance while editing.
- [x] T006 [US1] Implement `handleRenameCategory` in src/pages/admin/AdminTechStack.tsx (depends on T003-T005): update `tech_categories` row (by `id`) `name` to the trimmed new name, then update every `tech_stack` row with `category` equal to the old name to the new name, then call `reloadItems()`, then show success toast "Category renamed". On any error, show error toast and call `reloadItems()` so the UI reflects persisted truth (contract failure-mode rule).

**Checkpoint**: User Story 1 fully functional — happy-path rename works end to end.

---

## Phase 4: User Story 2 - Reject invalid names (Priority: P2)

**Goal**: Empty/whitespace-only and duplicate category names are rejected with a clear error before any write, with zero data modified.

**Independent Test**: Attempt to rename a category to an empty string, a whitespace-only string, and an existing category name (including a case-only variant such as `frontend` for `Frontend`). Expect rejection with a clear error toast each time, and that neither `tech_categories` nor `tech_stack` changes.

### Implementation for User Story 2

- [x] T007 [US2] Wire duplicate rejection into `handleRenameCategory` in src/pages/admin/AdminTechStack.tsx (depends on T006): before any write, use `findCategoryByName` (T002) to check whether another category already uses the new name (case-insensitive, excluding the category being renamed); if so, show error toast "A category with this name already exists" and return without writing.
- [x] T008 [US2] Wire empty-name rejection into `handleRenameCategory` in src/pages/admin/AdminTechStack.tsx: trim the draft; if empty, show error toast "Category name cannot be empty" and return without writing.
- [x] T009 [US2] Verify rejection ordering in src/pages/admin/AdminTechStack.tsx: all validation runs BEFORE any Supabase write, so a rejected rename modifies zero rows (no partial updates).

**Checkpoint**: User Stories 1 AND 2 both work independently.

---

## Phase 5: User Story 3 - Cancel without consequences (Priority: P3)

**Goal**: Cancelling a rename discards the draft and exits edit mode with no writes; original name retained.

**Independent Test**: Start a rename, type a different name, then click Cancel. Expect the header to keep the original name and no data modified in either table.

### Implementation for User Story 3

- [x] T010 [US3] Implement Cancel in the rename edit mode in src/pages/admin/AdminTechStack.tsx (depends on T005): clicking Cancel clears `editingCategory` and `categoryDraft` and does not touch Supabase.
- [x] T011 [US3] Support the Escape key to cancel an in-progress rename in src/pages/admin/AdminTechStack.tsx, consistent with the existing ConfirmModal Escape pattern; verify it does not trigger a save.

**Checkpoint**: All user stories independently functional.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Quality gates and manual verification.

- [x] T012 [P] Run `npm run lint` and fix any warnings/errors in src/pages/admin/AdminTechStack.tsx (zero warnings, zero errors).
- [x] T013 [P] Run `npm run build` (`tsc -b && vite build`) and fix any TypeScript diagnostics in src/pages/admin/AdminTechStack.tsx (zero errors).
- [ ] T014 Execute the manual validation scenarios in .specify/specs/001-edit-category-name/quickstart.md against a running dev server (rename, invalid names, cancel, edge cases) and confirm all pass.
- [x] T015 [P] Verify accessibility and responsive behavior of the new inline edit control in src/pages/admin/AdminTechStack.tsx: visible focus styles on the input, Enter submits the form, Escape cancels, and layout is correct at 375/768/1280 px widths.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup
- **User Stories (Phase 3+)**: All depend on Foundational completion
  - US1 (P1) has no story dependencies
  - US2 (P2) depends on US1's `handleRenameCategory` (T006) and the helper (T002)
  - US3 (P3) depends on US1's inline edit UI (T005)
  - US2 and US3 are mutually independent once US1 is complete
- **Polish (Final Phase)**: Depends on all desired user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational - no dependencies on other stories
- **User Story 2 (P2)**: Depends on US1 (T006) and Foundational (T002); independently testable after US1
- **User Story 3 (P3)**: Depends on US1 (T005); independently testable after US1

### Within Each User Story

- Validation before writes (US2 guards run before any Supabase call)
- Core implementation before integration
- Story complete before moving to next priority

### Parallel Opportunities

- T012, T013, T015 (Polish) can run in parallel - independent read-only checks
- All implementation tasks touch the same file (`src/pages/admin/AdminTechStack.tsx`), so within-story parallelism is intentionally not used to avoid merge conflicts
- Once US1 is complete, US2 and US3 can be implemented in parallel by separate sessions since they modify distinct parts of the handler/UI

---

## Parallel Example: After User Story 1

```bash
# Launch User Story 2 and User Story 3 together (distinct concerns in the same file):
Task: "Duplicate + empty validation in handleRenameCategory (T007-T009)"
Task: "Cancel + Escape handling in the rename edit mode (T010-T011)"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational
3. Complete Phase 3: User Story 1
4. **STOP and VALIDATE**: Rename a category end to end (admin + public site)
5. Deploy/demo if ready

### Incremental Delivery

1. Setup + Foundational - foundation ready
2. User Story 1 - happy-path rename (MVP!)
3. User Story 2 - invalid-name protection
4. User Story 3 - safe cancel
5. Polish - lint/build gates + manual quickstart validation

### Parallel Team Strategy

With multiple developers:
1. Team completes Setup + Foundational together
2. Developer A: User Story 1
3. Once US1 lands: Developer B (US2) and Developer C (US3) in parallel
4. Team runs Polish gates together

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- Each user story is independently completable and testable via quickstart.md scenarios
- No automated tests were requested; the manual validation tasks in quickstart.md cover every acceptance scenario
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- Avoid: vague tasks, same-file parallel edits that break mergeability
