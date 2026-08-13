# Tasks: Admin Profile Update

**Input**: Design documents from `.specify/features/admin-profile-update/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, quickstart.md

**Organization**: Single user story covering the admin profile update functionality.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies between them)
- **[US1]**: Dynamic Profile Info
- Include exact file paths in all descriptions

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Database schema changes required before UI updates.

- [x] T001 Use `supabase-devportfolio` MCP to apply migration adding `avatar_url`, `location`, and `short_description` (all type `text`) columns to the `public.about` table.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

- [x] T002 Update `src/utils/types.ts` to add optional `avatar_url`, `location`, and `short_description` fields to the `About` interface.

**Checkpoint**: Database and types are ready.

---

## Phase 3: User Story 1 — Dynamic Profile Info (Priority: P1) — MVP

**Goal**: Allow admin to upload an avatar and update location/description, which reflect on the Home page.

**Independent Test**: Scenario 1 (Admin update) and Scenario 2 (Home page reflection) from `quickstart.md`.

### Implementation for User Story 1

- [x] T003 [P] [US1] Update `src/pages/admin/AdminAbout.tsx` to include `ImageUploader` for `avatar_url` (with `folder="profile"`) and text inputs for `location` and `short_description`. Ensure `handleSave` persists them to Supabase.
- [x] T004 [P] [US1] Update `src/pages/Home.tsx` to use `aboutData?.avatar_url`, `aboutData?.location`, and `aboutData?.short_description` with appropriate hardcoded fallbacks in the Hero section.

**Checkpoint**: At this point, User Story 1 should be fully functional and testable independently.

---

## Phase 4: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

- [x] T005 [P] Run `npm run lint` in the project root and fix any new warnings/errors.
- [x] T006 [P] Run `npm run build` in the project root to verify TypeScript compilation.
- [x] T007 Run quickstart.md validation manually to ensure UI matches expectations and fallbacks trigger correctly when fields are null.