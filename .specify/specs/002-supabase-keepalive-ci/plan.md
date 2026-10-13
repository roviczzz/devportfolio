# Implementation Plan: Supabase Free Tier Keepalive & CI Hygiene

**Branch**: `002-supabase-keepalive-ci` | **Date**: 2026-10-13 | **Spec**: [.specify/specs/002-supabase-keepalive-ci/spec.md](spec.md)

**Input**: Feature specification from `.specify/specs/002-supabase-keepalive-ci/spec.md`

## Summary

Automate Supabase Free Tier keepalive requests via a scheduled GitHub Actions workflow (`wake-up-supabase.yml`) to prevent project auto-pausing after 7 days of inactivity, while auditing and cleaning orphaned files, dead code, and lint violations across the existing codebase.

The keepalive action uses a zero-dependency Python 3 runner on `ubuntu-latest` to send authenticated HTTP requests to both PostgREST (`/rest/v1/`) and GoTrue Auth (`/auth/v1/health`) endpoints daily at 06:00 UTC using credentials from a secure repository secret (`SUPABASE_PROJECTS_JSON`). Concurrently, unnecessary artifacts (including a 2.4 MB `.har` dump and dead Pinterest integrations) will be removed, React hook lint errors resolved, and all routes and form validations verified.

## Technical Context

**Language/Version**: TypeScript 5.9 (frontend), Python 3.10+ (GitHub Actions keepalive runner), Node.js 20+ (build/lint toolchain).

**Primary Dependencies**: React 19.2, `@supabase/supabase-js` 2.106.2, Vite 8, ESLint 9. Python standard library (`urllib.request`, `json`, `os`, `sys`) with 0 external packages for keepalive automation.

**Storage**: Supabase PostgreSQL (Free Tier), Supabase Auth.

**Testing**: Local verification scripts (`python3 -c ...`), route resolution verification tests, ESLint quality gate (`npm run lint`), TypeScript compile check (`tsc -b`), and Vite production build (`vite build`).

**Target Platform**: GitHub Actions (`ubuntu-latest`), Web / Netlify SPA production deployment.

**Project Type**: React Web SPA + GitHub Actions CI/Automation.

**Performance Goals**: Keepalive workflow execution < 10 seconds total runtime (< 1 minute runner usage per daily run). Public web bundle cleaned of unused assets (saving > 2.4 MB from deployed build output).

**Constraints**:
- Secrets MUST NOT leak in GitHub Actions logs.
- Anon/publishable keys only (never `service_role`).
- GitHub Actions monthly free tier allowance: 2,000 minutes; daily keepalive will consume ~30 minutes/month.
- Supabase free-tier 7-day inactivity pause threshold.

**Scale/Scope**: 1 primary Supabase portfolio project, with extensible JSON schema supporting $N$ projects.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Requirement | Status | Notes |
|---|---|---|---|
| **I. Code Quality** | Strict TypeScript, zero ESLint errors/warnings, no dead code, kebab-case assets | **PASS** | Fixes 2 ESLint violations in `PhotoCarousel` & `WidgetCarousel`. Deletes dead code (`pinterest.ts`, `usePinterestPins.ts`) and unreferenced assets. |
| **II. Testing Standards** | Observable behavior testing, mock external boundaries, route/validation integrity | **PASS** | Verification scenarios detailed in `quickstart.md` cover keepalive script and route contracts. |
| **III. UX Consistency** | Shared tokens, no layout shifts, keyboard navigation | **PASS** | No public visual/style modifications; preserves existing UI behavior intact. |
| **IV. Performance** | < 200 KB initial JS gzip, tree-shaking, no unneeded assets | **PASS** | Eliminates 2.4 MB `.har` file from `public/` directory so it is not bundled or deployed. |
| **V. Test-First Development** | Red-green-refactor cycle, validation scenarios pre-defined | **PASS** | Runnable scenarios in `quickstart.md` and contract schemas defined prior to implementation tasks. |
| **VI. Feature Branching** | Dedicated branch matching slug, spec artifacts co-located | **PASS** | Operating on branch `002-supabase-keepalive-ci`; all spec artifacts in `.specify/specs/002-supabase-keepalive-ci/`. |

## Project Structure

### Documentation (this feature)

```text
.specify/specs/002-supabase-keepalive-ci/
├── spec.md              # Feature specification
├── plan.md              # Implementation plan (this file)
├── research.md          # Phase 0: Research decisions & rationale
├── data-model.md        # Phase 1: Data entities & cleanup inventory
├── quickstart.md        # Phase 1: Runnable validation scenarios
├── contracts/           # Phase 1: Interface contracts & schemas
│   ├── keepalive-workflow-contract.md
│   ├── supabase-projects-json-schema.json
│   └── routes-contract.md
├── checklists/
│   └── requirements.md  # Spec quality checklist
└── tasks.md             # Phase 2: Actionable implementation tasks (via speckit-tasks)
```

### Source Code (repository root)

```text
.github/
└── workflows/
    └── wake-up-supabase.yml          # NEW: Scheduled keepalive workflow

public/
    ├── _redirects
    ├── logo.webp
    ├── photo-1.webp
    └── [deleted: localhost_Archive.har, vite.svg]

src/
    ├── App.tsx
    ├── main.tsx
    ├── routes.tsx                    # VERIFIED: 10 route mappings
    ├── components/
    │   ├── PhotoCarousel.tsx         # FIX: Add missing useEffect dependency
    │   ├── WidgetCarousel.tsx        # FIX: Avoid setState in useEffect body
    │   └── ...
    ├── pages/
    │   ├── Home.tsx
    │   └── admin/
    └── utils/
        └── [deleted: src/assets/react.svg, src/config/pinterest.ts, src/hooks/usePinterestPins.ts]
```

**Structure Decision**: Standard Vite + React SPA structure with a dedicated `.github/workflows/` entry for CI/CD automation. No structural reshuffling required.

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

*No constitution violations. All principles pass without exceptions.*

