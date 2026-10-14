# Implementation Plan: Supabase Free Tier Keepalive & CI Hygiene

**Branch**: `feature/002-supabase-keepalive-ci` | **Date**: 2026-10-13 | **Spec**: [.specify/specs/002-supabase-keepalive-ci/spec.md](spec.md)

**Input**: Feature specification from `.specify/specs/002-supabase-keepalive-ci/spec.md`

## Summary

Establish automated maintenance for Supabase Free Tier projects via a scheduled GitHub Actions workflow (`wake-up-supabase.yml`) to prevent project auto-pausing after 7 days of inactivity, establish continuous integration quality gates (`ci.yml`), install and configure Vitest with automated unit tests for routes and validations, and perform a comprehensive repository cleanup purging dead code, orphaned assets (including a 2.4 MB `.har` dump), obsolete CI configs (`.gitlab-ci.yml`), and legacy root planning docs (`plan.md`).

The keepalive action uses a zero-dependency Python 3 runner on `ubuntu-latest` supporting dual secret configuration modes: either individual secrets (`SUPABASE_URL` + `SUPABASE_ANON_KEY`) or a multi-project JSON array (`SUPABASE_PROJECTS_JSON`). It pings a PostgREST table read (`/rest/v1/<table>?select=*&limit=1`, default `about` — amended 2026-10-14 after Supabase deprecated public-key access to the `/rest/v1/` OpenAPI root) and the GoTrue Auth (`/auth/v1/health`) endpoint daily at 06:00 UTC and supports manual dispatch (`workflow_dispatch`). Concurrently, the CI workflow automates `npm run lint`, `npm test`, and `npm run build` on pushes and pull requests.

## Technical Context

**Language/Version**: TypeScript 5.9 (frontend), Python 3.10+ (GitHub Actions keepalive runner), Node.js 20+ (build/lint/test toolchain).

**Primary Dependencies**: React 19.2, `@supabase/supabase-js` 2.106.2, Vite 8, ESLint 9, Vitest (test framework). Python standard library (`urllib.request`, `json`, `os`, `sys`) with 0 external packages for keepalive automation.

**Storage**: Supabase PostgreSQL (Free Tier), Supabase Auth.

**Testing**: Vitest (`npm test`), testing `src/routes.test.ts` (route map integrity) and `src/utils/validations.test.ts` (domain validation functions); static analysis via ESLint 9 (`npm run lint`), TypeScript strict compile check (`tsc -b`), and Vite production build (`vite build`).

**Target Platform**: GitHub Actions (`ubuntu-latest`), Web / Netlify SPA production deployment.

**Project Type**: React Web SPA + GitHub Actions CI/Automation.

**Performance Goals**:
- Keepalive workflow execution < 10 seconds total runtime (< 1 minute runner usage per daily run).
- CI workflow execution < 2 minutes on pull requests.
- Public web bundle cleaned of unused assets (saving > 2.4 MB from deployed build output).

**Constraints**:
- Secrets MUST NOT leak in GitHub Actions logs (anon key masked/never printed).
- Anon/publishable keys only (never `service_role`).
- GitHub Actions monthly free tier allowance: 2,000 minutes; daily keepalive will consume ~30 minutes/month.
- Supabase free-tier 7-day inactivity pause threshold.

**Scale/Scope**: 1 primary Supabase portfolio project, with extensible support for both individual secrets and multi-project JSON arrays.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Requirement | Status | Notes |
|---|---|---|---|
| **I. Code Quality** | Strict TypeScript, zero ESLint errors/warnings, no dead code, kebab-case assets | **PASS** | Fixes 2 ESLint violations in `PhotoCarousel` & `WidgetCarousel`. Purges dead code (`pinterest.ts`, `usePinterestPins.ts`), unreferenced assets (`.svg`, `.har`), and stale repo files (`.gitlab-ci.yml`, root `plan.md`). |
| **II. Testing Standards** | Observable behavior testing, mock external boundaries, route/validation integrity | **PASS** | Configures Vitest with unit tests for route integrity (`src/routes.test.ts`) and validation constraints (`src/utils/validations.test.ts`). |
| **III. UX Consistency** | Shared tokens, no layout shifts, keyboard navigation | **PASS** | No public visual/style modifications; preserves existing UI behavior intact. |
| **IV. Performance** | < 200 KB initial JS gzip, tree-shaking, no unneeded assets | **PASS** | Eliminates 2.4 MB `.har` file from `public/` directory so it is not bundled or deployed to Netlify. |
| **V. Test-First Development** | Red-green-refactor cycle, validation scenarios pre-defined | **PASS** | Concrete validation contracts, test schemas, and quickstart scenarios pre-defined prior to implementation tasks. |
| **VI. Feature Branching** | Dedicated `feature/<slug>` branch, spec artifacts co-located | **PASS** | Operating on branch `feature/002-supabase-keepalive-ci`; all spec artifacts in `.specify/specs/002-supabase-keepalive-ci/`. |

## Project Structure

### Documentation (this feature)

```text
.specify/specs/002-supabase-keepalive-ci/
├── spec.md              # Feature specification
├── plan.md              # Implementation plan (this file)
├── research.md          # Phase 0: Research decisions & rationale
├── data-model.md        # Phase 1: Data entities, secret modes & cleanup inventory
├── quickstart.md        # Phase 1: Runnable validation scenarios
├── contracts/           # Phase 1: Interface contracts & schemas
│   ├── keepalive-workflow-contract.md
│   ├── ci-workflow-contract.md
│   ├── testing-contract.md
│   ├── routes-contract.md
│   └── supabase-projects-json-schema.json
├── checklists/
│   └── requirements.md  # Spec quality checklist
└── tasks.md             # Phase 2: Actionable implementation tasks (via speckit-tasks)
```

### Source Code & Infrastructure Changes

```text
.github/
└── workflows/
    ├── wake-up-supabase.yml          # NEW: Scheduled keepalive workflow (dual secret mode)
    └── ci.yml                        # NEW: Continuous integration quality gates

public/
    ├── _redirects
    ├── logo.webp
    ├── photo-1.webp
    └── [deleted: localhost_Archive 26-07-04 09-59-42.har, vite.svg]

src/
    ├── App.tsx
    ├── main.tsx
    ├── routes.tsx                    # VERIFIED: 11 route objects (3 top-level + 8 admin children incl. index)
    ├── routes.test.ts                # NEW: Route map integrity unit tests
    ├── components/
    │   ├── PhotoCarousel.tsx         # FIX: Add missing useEffect dependency
    │   ├── WidgetCarousel.tsx        # FIX: Avoid setState in useEffect body
    │   └── ...
    ├── pages/
    │   ├── Home.tsx
    │   └── admin/
    └── utils/
        ├── validations.ts            # NEW: Domain validation helpers (resume, categories, URLs)
        ├── validations.test.ts       # NEW: Validation unit tests
        └── [deleted: src/assets/react.svg, src/config/pinterest.ts, src/hooks/usePinterestPins.ts, src/data/]

Root files:
    ├── package.json                  # MODIFIED: Add vitest, "test": "vitest run" script
    └── [deleted: .gitlab-ci.yml, plan.md]
```

**Structure Decision**: Standard Vite + React SPA structure with a dedicated `.github/workflows/` entry for CI/CD automation. Co-located tests under `src/` conforming to Constitution Principle II and V.

**Naming Note**: The Spec Kit feature *directory slug* is `002-supabase-keepalive-ci` (under `.specify/specs/`), while the *git branch* is `feature/002-supabase-keepalive-ci` per Constitution Principle VI. The two share the slug but are not identical strings.

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

*No constitution violations. All principles pass without exceptions.*

**Manual gates (not automated here)**: Constitution Development Workflow gates 4 (Lighthouse ≥ 90) and 5 (cross-browser smoke) are not part of this feature's CI workflow; they remain manual pre-merge steps, captured as task T030. Principle IV's `vite-bundle-visualizer` bundle check also remains a manual deployment-time step.


