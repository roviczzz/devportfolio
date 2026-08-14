# Research: Edit Category Name

Consolidated findings for feature `001-edit-category-name`. All unknowns from the Technical Context were resolved before this phase (the only open item — test framework — was resolved by explicit user decision to defer automated tests).

## Decision 1: Rename semantics for denormalized name references

**Decision**: A category rename updates `tech_categories.name` and, in the same action, every `tech_stack.category` value equal to the old name.

**Rationale**: `tech_stack.category` is a free-text name reference, not a foreign key. The public site (`Home.tsx`) groups items via `item.category` and orders categories via `tech_categories.sort_order`. Both tables must therefore be updated consistently or the rename would appear half-applied (category header changed but items regrouped under the old name, or vice versa). Updating both keeps FR-002 and FR-006 satisfiable with no schema change.

**Alternatives considered**:
- Add a `category_id` FK and JOIN — rejected. Requires a schema migration, data backfill, and rewrites of every query in `Home.tsx` and `AdminTechStack.tsx`. Risk and scope are not justified for a single-admin rename.
- Postgres function / trigger wrapping both updates atomically — rejected. Supabase JS (REST) cannot run multi-statement transactions, and adding a server-side function is deployment overhead beyond the need. Sequenced client writes with error handling and a reload-on-failure fallback are sufficient at this scale.

**Notes**: Only DB-backed categories (rows present in `tech_categories`) are renamable in v1, matching the existing delete/reorder behavior. Orphaned names that exist only on `tech_stack` items (e.g. "Uncategorized") are not editable.

## Decision 2: Duplicate and empty-name validation

**Decision**: Reject empty/whitespace-only names and duplicates before writing, using a case-insensitive comparison that excludes the category being renamed.

**Rationale**: Satisfies FR-004 and FR-005. Case-insensitive comparison prevents "Frontend" vs "frontend" from becoming two categories after a rename.

**Alternatives considered**: A database unique constraint — rejected because existing data could already contain duplicates (constraint creation could fail) and app-level validation fully covers the single-admin usage.

## Decision 3: UI pattern

**Decision**: Inline edit in the category header — a pencil (`faPen`) icon beside the existing drag/delete controls; when active, the header swaps to an input with Save/Cancel.

**Rationale**: Mirrors the page's existing inline editing conventions (CollapsibleCard form with Update/Cancel, `admin-input`/`admin-btn` classes) and the delete affordance placement. Rename is non-destructive and cancelable, so a modal is unnecessary; a success/error toast gives feedback via the existing `ToastContext`.

**Alternatives considered**: A dedicated modal form — rejected as heavier than needed and inconsistent with the page's inline editing style. Reusing the item edit form — rejected because that form edits `tech_stack` items, not `tech_categories`.

## Decision 4: Testing

**Decision**: No automated tests for this feature; verification is manual via [quickstart.md](quickstart.md).

**Rationale**: Explicit user decision. The repo has no test framework configured, and adding one was out of scope for this feature.

**Alternatives considered**: Vitest + React Testing Library setup with Supabase mocks — deferred to a future tooling task.
