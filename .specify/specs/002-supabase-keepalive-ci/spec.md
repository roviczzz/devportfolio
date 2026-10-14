# Feature Specification: Supabase Free Tier Keepalive & CI Hygiene

**Feature Branch**: `feature/002-supabase-keepalive-ci`

**Created**: 2026-10-13

**Status**: Draft

**Input**: User description: "verify existing code, validations, tests, and routes. clean unnecessary files. create new github actions to maintain supabase free tier activity. you may use this repository as reference https://github.com/wilhelmsendk/wake-up-supabase. research before implementation."

## Clarifications

### Session 2026-10-13

- Q: Should the GitHub Actions configuration include a continuous integration (CI) workflow running lint and build checks on pushes and pull requests in addition to the scheduled Supabase keepalive workflow? → A: Keepalive and CI — Create the keepalive workflow plus a CI workflow running lint and build checks on pushes and pull requests.
- Q: Should this feature set up an automated testing framework (such as Vitest) to test routes and input validations, or should verification rely strictly on static analysis (TypeScript and ESLint)? → A: Install Vitest and add baseline tests — Set up Vitest and write unit tests covering routes and form validation logic.
- Q: Which Supabase API endpoint should the keepalive workflow ping to prevent the database from pausing? → A: PostgREST root (/rest/v1/) with anon key as established in the wake-up-supabase reference.
- Q: Should the cleanup of unnecessary files include non-source repository clutter (such as public directory archives, root plan.md, and stale .gitlab-ci.yml) in addition to orphaned source files in src/? → A: Comprehensive cleanup — Remove public/*.har, .gitlab-ci.yml, root plan.md, and orphaned src/ files.
- Q: How should GitHub Actions secrets be structured to supply the Supabase project credentials for the keepalive workflow? → A: Dual support — Accept either individual secrets (SUPABASE_URL + SUPABASE_ANON_KEY) or SUPABASE_PROJECTS_JSON.

> **Post-clarification refinements (2026-10-13)**: FR-005 was widened from a single PostgREST ping to a dual-endpoint probe (`/rest/v1/` + `/auth/v1/health`); FR-010/FR-013 now include `npm test` in the CI pipeline; FR-009/SC-005 were extended to unused starter assets (`public/vite.svg`, `src/assets/react.svg`) and the empty `src/data/`. The answers above are retained as the original decision record.

> **Post-implementation amendment (2026-10-14, Phase 8 verification)**: The PostgREST root probe (`/rest/v1/`) now returns `401 UNAUTHORIZED_INVALID_API_KEY_TYPE` for anon/publishable keys — Supabase deprecated public-key access to the OpenAPI root (changelog #42949). Gateway-rejected requests and `/auth/v1/health` never reach Postgres, so neither resets the database inactivity timer. FR-005 was amended to probe a real table read (`/rest/v1/<table>?select=*&limit=1`, default `about`, overridable per project) plus `/auth/v1/health`; the answers above are retained as the original decision record.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Supabase Project Stays Active Automatically (Priority: P1)

As a developer maintaining the portfolio on Supabase's free tier, I need the Supabase project to remain awake without manual intervention so that visitors always reach a live, responsive backend.

**Why this priority**: Supabase automatically pauses free-tier projects after approximately 7 days of inactivity. A paused project causes data-fetching failures for every portfolio visitor until manually reactivated, which is a hard availability failure.

**Independent Test**: Can be fully tested by verifying that the scheduled workflow executes and sends authenticated HTTP requests to both a PostgREST table read (`/rest/v1/<table>?select=*&limit=1`) and the GoTrue auth-health endpoint (`/auth/v1/health`), each receiving a 2xx response, with the job exiting with code 0. This alone prevents the pausing problem.

**Acceptance Scenarios**:

1. **Given** the Supabase project has been inactive for 6 days, **When** the daily scheduled workflow runs at 06:00 UTC, **Then** successful authenticated pings are sent to both `/rest/v1/<table>?select=*&limit=1` and `/auth/v1/health`, each returning a 2xx response, and the inactivity timer resets to zero.
2. **Given** neither the individual secrets (`SUPABASE_URL` and `SUPABASE_ANON_KEY`) nor the multi-project secret (`SUPABASE_PROJECTS_JSON`) are configured, **When** the workflow runs, **Then** the job fails with a clear human-readable error message explaining the missing credentials and how to configure them.
3. **Given** the Supabase URL or anon key in the secret is malformed, **When** the workflow runs, **Then** the job fails with a descriptive error pointing to the misconfigured project, not a generic network error.

---

### User Story 2 - Developer Can Trigger the Keepalive Manually (Priority: P2)

As a developer, I need to be able to trigger the keepalive workflow on demand so that I can verify the configuration is correct after initial setup without waiting for the next scheduled run.

**Why this priority**: Manual triggering is the fastest way to validate secret configuration after setup and is the only feedback loop available before the first scheduled run.

**Independent Test**: Can be fully tested by pressing "Run workflow" in the GitHub Actions UI and confirming the job completes successfully with a 2xx response logged.

**Acceptance Scenarios**:

1. **Given** the workflow is configured with `workflow_dispatch`, **When** a developer triggers it manually from GitHub Actions, **Then** the workflow runs immediately and produces the same output as the scheduled run.

---

### User Story 3 - Codebase Is Free of Orphaned or Stale Files (Priority: P3)

As a maintainer of the portfolio repository, I want unnecessary source files, unused imports, production asset bloat, and stale configuration artifacts removed so that the codebase reflects only what is actively in use.

**Why this priority**: Dead code and static asset bloat increase repository size, clutter production build distributions, increase cognitive overhead, and can mask real problems during audits or onboarding. Removing them improves long-term maintainability and reduces build artifacts.

**Independent Test**: Can be validated independently by running ESLint with zero warnings/errors, verifying that no orphaned route definitions reference non-existent page components, confirming all imported modules resolve without errors, and confirming `public/*.har`, `public/vite.svg`, `src/assets/react.svg`, `.gitlab-ci.yml`, root `plan.md`, the abandoned `src/config/pinterest.ts` + `src/hooks/usePinterestPins.ts`, and the empty `src/data/` directory are absent.

**Acceptance Scenarios**:

1. **Given** the current codebase, **When** ESLint runs (`npm run lint`), **Then** it exits with zero errors and zero warnings.
2. **Given** all route definitions in `routes.tsx`, **When** each route's `component` or `element` target is resolved, **Then** every target file exists and exports the expected component.
3. **Given** all files in `src/`, **When** imports are audited, **Then** no import references a file that does not exist or a symbol that is not exported.
4. **Given** repository assets and root files, **When** the cleanup audit completes, **Then** every stale or orphaned artifact enumerated in FR-009 is purged from the repository.

---

### User Story 4 - Automated CI Quality Gates Run on Pull Requests and Pushes (Priority: P2)

As a maintainer, I need automated CI checks on pushes and pull requests so that broken builds, TypeScript regressions, or lint violations are caught before code is merged to main.

**Why this priority**: Enforces repository health automatically, ensuring that future commits do not degrade code quality or break the build.

**Independent Test**: Can be validated by opening a pull request or pushing a commit and observing that the CI workflow runs `npm run lint` and `npm run build`, failing on errors and passing when clean.

**Acceptance Scenarios**:

1. **Given** a pull request or push to branches (including `main`), **When** the CI workflow triggers, **Then** it executes dependency installation, linting (`npm run lint`), test execution (`npm test`), and compilation (`npm run build`).
2. **Given** a commit that introduces a lint error, failing test, or TypeScript error, **When** CI runs, **Then** the workflow fails with an error status and prevents unvetted merges.

---

### User Story 5 - Automated Test Suite Verifies Routes and Validations (Priority: P2)

As a developer, I need an automated test suite powered by Vitest to verify routes and critical form/data validations so that regressions are detected immediately during local development and CI.

**Why this priority**: Aligning with the project constitution's testing standards, establishing automated tests for routes and validations guarantees that refactoring, cleanup, or future features do not break critical navigation or user data integrity.

**Independent Test**: Can be validated by executing `npm test` locally and confirming all route consistency and form validation unit tests execute and pass with zero failures.

**Acceptance Scenarios**:

1. **Given** the test suite configured in `package.json`, **When** `npm test` runs, **Then** Vitest executes all defined test files and exits with code 0.
2. **Given** the route definitions in `routes.tsx`, **When** the route tests run, **Then** they verify that all routes map to valid, resolvable page components.
3. **Given** core admin form validations (e.g. required fields, URL formats, file sizes), **When** validation unit tests run with valid and invalid inputs, **Then** validation rules pass or reject expectedly.

---

### Edge Cases

- What happens when the Supabase project is already paused when the workflow runs? The PostgREST endpoint should return a non-2xx status (such as 503) or a connection timeout; the workflow must detect this and exit with a non-zero code.
- What happens if GitHub Actions has no available runners at the scheduled time? The workflow will queue and run when a runner is available; the schedule may drift slightly but inactivity resets as long as it runs within the 7-day window.
- What happens when a developer provides neither individual secrets nor the `SUPABASE_PROJECTS_JSON` secret? The workflow must fail fast with an explicit error detailing the missing configuration, not silently succeed.
- What happens if an unused file contains types or constants that are actually still referenced transitively? Removal must be verified by build success (`tsc -b && vite build`) with zero errors.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The system MUST include a GitHub Actions workflow that runs automatically on a daily schedule (no more than once per 24 hours) and sends an authenticated HTTP request to the configured Supabase project's active endpoint.
- **FR-002**: The workflow MUST support manual triggering via `workflow_dispatch` so developers can validate configuration without waiting for the next scheduled run.
- **FR-003**: The workflow MUST read Supabase project credentials exclusively from GitHub Actions secrets (never hardcoded), supporting either individual repository secrets (`SUPABASE_URL` and `SUPABASE_ANON_KEY`) or a JSON array secret (`SUPABASE_PROJECTS_JSON`), and MUST NOT print secret values in logs.
- **FR-004**: The workflow MUST exit with a non-zero code and print a specific, human-readable error if credentials are absent, the JSON is malformed, or any pinged project returns a non-2xx response.
- **FR-005**: The keepalive MUST, for each configured project, send authenticated GET requests to a PostgREST table read (`/rest/v1/<table>?select=*&limit=1`, where `<table>` resolves from the optional per-project `table` field in `SUPABASE_PROJECTS_JSON`, then the optional `SUPABASE_TABLE` secret, defaulting to `about`) and the GoTrue auth-health endpoint (`/auth/v1/health`), passing the anon/publishable key via `apikey` and `Authorization: Bearer <key>` headers. Table names MUST match `[A-Za-z_][A-Za-z0-9_]*` and fail fast otherwise. Both requests MUST be treated as activity probes; the table read guarantees real database activity (PostgREST executes SQL with RLS evaluation) that resets the inactivity timer, and the auth-health probe adds resilience if Supabase changes its activity tracking. The PostgREST root (`/rest/v1/`) MUST NOT be probed with public keys — Supabase deprecated public-key access to the OpenAPI root (changelog #42949).
- **FR-006**: The codebase MUST pass `npm run lint` with zero errors and zero warnings after the cleanup phase.
- **FR-007**: The codebase MUST pass `tsc -b && vite build` with zero TypeScript diagnostics after the cleanup phase.
- **FR-008**: All route definitions MUST reference component files that exist and export the expected default export.
- **FR-009**: The cleanup phase MUST remove all unreferenced source files in `src/` (including the abandoned `src/config/pinterest.ts`, `src/hooks/usePinterestPins.ts`, and the empty `src/data/` directory), remove unused/stale assets in `public/` (including the `public/*.har` archive and `public/vite.svg`) and `src/assets/` (including `src/assets/react.svg`), remove obsolete CI configs (`.gitlab-ci.yml`), and remove legacy root docs (`plan.md`), ensuring zero dead code or legacy clutter remains.
- **FR-010**: The repository MUST include a GitHub Actions CI workflow triggered on pushes and pull requests to target branches (including `main`) that executes dependency installation, `npm run lint`, `npm test`, and `tsc -b && vite build`.
- **FR-011**: The project MUST configure Vitest as the unit testing framework with an `npm test` script in `package.json`.
- **FR-012**: The test suite MUST include unit tests covering route integrity (confirming all routes resolve to expected components) and validation logic (confirming required inputs and format constraints behave correctly).
- **FR-013**: The CI workflow MUST treat test failures as blockers, failing the run if any test fails.

### Key Entities

- **Keepalive Workflow**: A scheduled automation artifact that fires daily and sends a liveness signal to the Supabase project. Carries no business logic beyond HTTP health-checking.
- **CI Workflow**: A continuous integration automation artifact triggered on branch pushes and pull requests that validates code formatting, linting, unit tests, and TypeScript compilation.
- **Test Suite**: Automated unit tests authored using Vitest covering route definitions and data/form validation logic.
- **Supabase Project Config**: Credential structure provided via GitHub secrets, either as individual secrets (`SUPABASE_URL` + `SUPABASE_ANON_KEY`) or as an array of `{name, url, anon_key}` tuples via `SUPABASE_PROJECTS_JSON`.
- **Orphaned and Stale Artifacts**: Any unreferenced or stale file enumerated in FR-009 that bloats the repository or distribution — including abandoned `src/` code (`src/config/pinterest.ts`, `src/hooks/usePinterestPins.ts`), unused assets (`public/vite.svg`, `src/assets/react.svg`, the `public/*.har` archive), the empty `src/data/` directory, obsolete CI configs (`.gitlab-ci.yml`), and legacy root docs (`plan.md`).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: The Supabase project remains active and accessible to portfolio visitors without any manual reactivation for a rolling 30-day period after the workflow is deployed.
- **SC-002**: The scheduled workflow completes successfully (exit code 0) on every daily run, as evidenced by a green run history in GitHub Actions.
- **SC-003**: The full lint, test, and build pipeline (`npm run lint`, `npm test`, and `tsc -b && vite build`) passes with zero errors after the cleanup phase completes.
- **SC-004**: Every portfolio page loads data successfully (no Supabase "project paused" errors) on the first request after any period of developer inactivity.
- **SC-005**: The cleanup phase removes 100% of the repository clutter enumerated in FR-009 (reclaiming at least 2.4 MB of unused assets from the deployed bundle), reducing production build size and repository bloat with zero functional regressions.
- **SC-006**: The continuous integration workflow runs on PRs and pushes, completing successfully for valid code and failing on lint, test, or build violations.
- **SC-007**: Automated tests executed via `npm test` achieve a 100% pass rate locally and in the GitHub Actions CI environment.

## Assumptions

- The portfolio's Supabase project is on the Free tier and subject to the 7-day inactivity pause policy.
- The GitHub repository is configured to allow GitHub Actions to run (Actions are enabled in repository settings).
- The developer will configure either individual GitHub secrets (`SUPABASE_URL` and `SUPABASE_ANON_KEY`) or `SUPABASE_PROJECTS_JSON` after the workflow file is committed; this step is a one-time human action outside the automated scope.
- The anon/publishable key already in use by the application (`VITE_SUPABASE_PUBLISHABLE_KEY`) is the same key type used for the keepalive request — no new credentials are required.
- The existing codebase's orphaned-file audit will be performed against the current `src/` directory tree at implementation time; the exact set of files to remove is a discovery task during planning.
- No notification system (Slack, email) is in scope for this feature; workflow failure is visible through GitHub Actions' built-in status indicators and optional email notifications configured in GitHub account settings.
