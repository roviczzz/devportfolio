# Implementation Plan: Edit Category Name

**Branch**: `001-edit-category-name` | **Date**: 2026-08-14 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `.specify/specs/001-edit-category-name/spec.md`

## Summary

Admins can rename an existing tech-stack category directly on the Tech Stack admin page. Because `tech_stack.category` is a denormalized name reference (not a foreign key), a successful rename must update `tech_categories.name` AND every `tech_stack` row whose `category` equals the old name, so the public tech stack section (which groups items by category name and orders categories by `sort_order`) stays consistent. The UI adds an inline edit control to the existing category header (reusing the page's CollapsibleCard / toast / confirm patterns); invalid names (empty/whitespace-only or duplicates, case-insensitive) are rejected before any write. No schema changes and no new dependencies are required.

## Technical Context

**Language/Version**: TypeScript ~5.9 (strict mode per `tsconfig.app.json`), React 19.2, Vite 8

**Primary Dependencies**: `@supabase/supabase-js` ^2.106.2 (data access), `@fortawesome/fontawesome-svg-core` ^7.2.0 + `@fortawesome/free-solid-svg-icons` (icons, imported individually), `react-spring` ^10 (existing animations). No new dependencies.

**Storage**: Supabase Postgres — `public.tech_categories` (`id`, `name`, `sort_order`) and `public.tech_stack` (`id`, `name`, `category`, `icon_url`). RLS: public SELECT, authenticated admin ALL. `tech_stack.category` references `tech_categories.name` by value (no FK).

**Testing**: No automated test framework configured in the repo (no test runner, no `*.test.*` files). Per explicit user decision, automated tests are DEFERRED for this feature; validation is manual via [quickstart.md](quickstart.md).

**Target Platform**: Modern evergreen browsers (Chrome, Firefox, Safari); admin dashboard responsive at 375/768/1280 px minimum.

**Project Type**: Web application (React SPA: public portfolio + admin dashboard), single project.

**Performance Goals**: Public pages must keep Lighthouse Performance ≥ 90 (LCP ≤ 2.5 s, CLS ≤ 0.1). This admin-only feature must not add bundle size — no new dependencies, FontAwesome icons tree-shaken via individual imports.

**Constraints**: `tsc -b && vite build` zero errors; `npm run lint` zero warnings/errors; strict TS with no `any`; reuse existing admin design tokens/classes (`admin-input`, `admin-btn`, focus styles, keyboard navigation); no hardcoded hex colors in new code; Supabase updates/selects use column targeting rather than over-fetching.

**Scale/Scope**: Single-admin feature; small data volumes (a handful of categories / dozens of items); no pagination or concurrency support required. Rename applies only to DB-backed categories (those present in `tech_categories`), matching existing delete/reorder behavior.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Gate | Status |
|------|--------|
| TypeScript strict, zero `any`, assertions justified | PASS — project already strict; new code follows suit |
| ESLint zero warnings/errors | PASS — enforced as a quality gate |
| `tsc -b && vite build` zero diagnostics | PASS — enforced as a quality gate |
| Test suite green (Principle II) | VIOLATION — no test framework configured; user deferred automated tests for this feature (justified in Complexity Tracking) |
| UX consistency: shared tokens, focus styles, keyboard nav, mobile breakpoints | PASS — reuses existing `admin-*` classes and inline-edit/confirm patterns already on the page |
| Performance/bundle limits | PASS — no new dependencies; individual FontAwesome icon imports |
| Supabase column selection | PASS — new code uses targeted `update`/duplicate-check queries, no wildcard selects |

## Project Structure

### Documentation (this feature)

```text
.specify/specs/001-edit-category-name/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output (manual verification guide)
├── contracts/
│   └── tech-category-rename.md   # Phase 1 output (data-layer contract)
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)

```text
src/
├── pages/admin/
│   └── AdminTechStack.tsx   # MODIFIED: inline category rename UI + handler
├── components/admin/
│   ├── Animations.tsx       # reused (SlideDown, FadeInUp) - no change
│   ├── ToastContext.tsx     # reused (showToast) - no change
│   └── CollapsibleCard.tsx  # reused - no change
└── utils/
    └── types.ts             # TechCategory / TechStackItem types - no change
```

**Structure Decision**: Single-project layout (default). The feature is self-contained in the existing `AdminTechStack.tsx` page, consistent with how the page already handles add/edit/delete/reorder inline. No new files or modules are introduced; a `faPen` icon joins the existing `faGripVertical`/`faTrash` controls in the category header.

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| Test suite gate (Constitution II) | The repo has no test framework configured, and the user explicitly chose to defer automated tests for this feature, keeping scope limited to the rename behavior | Configuring Vitest + React Testing Library would expand scope beyond the rename feature and touch tooling the repo does not yet have; [quickstart.md](quickstart.md) provides manual verification steps covering every acceptance scenario instead |
