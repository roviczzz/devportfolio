# Feature Specification: Supabase Free Tier Keepalive & CI Hygiene

**Feature Branch**: `feature/002-supabase-keepalive-ci`

**Created**: 2026-10-13

**Status**: Draft

**Input**: User description: "verify existing code, validations, tests, and routes. clean unnecessary files. create new github actions to maintain supabase free tier activity. you may use this repository as reference https://github.com/wilhelmsendk/wake-up-supabase. research before implementation."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Supabase Project Stays Active Automatically (Priority: P1)

As a developer maintaining the portfolio on Supabase's free tier, I need the Supabase project to remain awake without manual intervention so that visitors always reach a live, responsive backend.

**Why this priority**: Supabase automatically pauses free-tier projects after approximately 7 days of inactivity. A paused project causes data-fetching failures for every portfolio visitor until manually reactivated, which is a hard availability failure.

**Independent Test**: Can be fully tested by verifying that the scheduled workflow executes, sends an authenticated HTTP request to the Supabase PostgREST or Auth endpoint, receives a 2xx response, and exits with code 0. This alone prevents the pausing problem.

**Acceptance Scenarios**:

1. **Given** the Supabase project has been inactive for 6 days, **When** the daily scheduled workflow runs at 06:00 UTC, **Then** a successful ping request is sent to the project and the inactivity timer resets to zero.
2. **Given** the required GitHub secret (`SUPABASE_PROJECTS_JSON`) is not configured, **When** the workflow runs, **Then** the job fails with a clear human-readable error message identifying the missing secret.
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

As a maintainer of the portfolio repository, I want unnecessary source files, unused imports, and stale configuration artifacts removed so that the codebase reflects only what is actively in use.

**Why this priority**: Dead code increases cognitive overhead when reading the project and can mask real problems during audits or onboarding. Removing it is a one-time cleanup that improves long-term maintainability.

**Independent Test**: Can be validated independently by running ESLint with zero warnings/errors, verifying that no orphaned route definitions reference non-existent page components, and confirming that all imported modules resolve without errors.

**Acceptance Scenarios**:

1. **Given** the current codebase, **When** ESLint runs (`npm run lint`), **Then** it exits with zero errors and zero warnings.
2. **Given** all route definitions in `routes.tsx`, **When** each route's `component` or `element` target is resolved, **Then** every target file exists and exports the expected component.
3. **Given** all files in `src/`, **When** imports are audited, **Then** no import references a file that does not exist or a symbol that is not exported.

---

### Edge Cases

- What happens when the Supabase project is already paused when the workflow runs? The Auth health endpoint should return a non-2xx or a connection timeout; the workflow must detect this and exit with a non-zero code.
- What happens if GitHub Actions has no available runners at the scheduled time? The workflow will queue and run when a runner is available; the schedule may drift slightly but inactivity resets as long as it runs within the 7-day window.
- What happens when a developer deletes the `SUPABASE_PROJECTS_JSON` secret? The workflow must fail fast with an explicit error, not silently succeed.
- What happens if an unused file contains types or constants that are actually still referenced transitively? Removal must be verified by build success (`tsc -b && vite build`) with zero errors.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The system MUST include a GitHub Actions workflow that runs automatically on a daily schedule (no more than once per 24 hours) and sends an authenticated HTTP request to the configured Supabase project's active endpoint.
- **FR-002**: The workflow MUST support manual triggering via `workflow_dispatch` so developers can validate configuration without waiting for the next scheduled run.
- **FR-003**: The workflow MUST read Supabase project credentials exclusively from a GitHub Actions secret (never hardcoded) and MUST NOT print secret values in logs.
- **FR-004**: The workflow MUST exit with a non-zero code and print a specific, human-readable error if the secret is absent, the JSON is malformed, or any project returns a non-2xx response.
- **FR-005**: The keepalive request MUST target an endpoint that reliably resets Supabase's inactivity timer (the `/auth/v1/health` endpoint as used in the reference implementation, using only the anon/publishable key).
- **FR-006**: The codebase MUST pass `npm run lint` with zero errors and zero warnings after the cleanup phase.
- **FR-007**: The codebase MUST pass `tsc -b && vite build` with zero TypeScript diagnostics after the cleanup phase.
- **FR-008**: All route definitions MUST reference component files that exist and export the expected default export.
- **FR-009**: No file in `src/` that is not imported by any other file or route MUST remain in the repository after the cleanup phase (orphaned files must be removed or justified with a comment).

### Key Entities

- **Keepalive Workflow**: A scheduled automation artifact that fires daily and sends a liveness signal to the Supabase project. Carries no business logic beyond HTTP health-checking.
- **Supabase Project Config**: The set of `{name, url, anon_key}` tuples stored as a GitHub secret. One entry per Supabase project (this portfolio has exactly one project).
- **Orphaned Source File**: Any `.ts`, `.tsx`, `.css`, or configuration file in the repository that is not reachable from any active import chain or build entry point.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: The Supabase project remains active and accessible to portfolio visitors without any manual reactivation for a rolling 30-day period after the workflow is deployed.
- **SC-002**: The scheduled workflow completes successfully (exit code 0) on every daily run, as evidenced by a green run history in GitHub Actions.
- **SC-003**: The full lint and build pipeline (`npm run lint` + `tsc -b && vite build`) passes with zero errors after the cleanup phase completes.
- **SC-004**: Every portfolio page loads data successfully (no Supabase "project paused" errors) on the first request after any period of developer inactivity.
- **SC-005**: The cleanup phase removes or justifies 100% of orphaned source files identified during the audit, with no regressions to existing functionality.

## Assumptions

- The portfolio's Supabase project is on the Free tier and subject to the 7-day inactivity pause policy.
- The GitHub repository is configured to allow GitHub Actions to run (Actions are enabled in repository settings).
- The developer will manually create the `SUPABASE_PROJECTS_JSON` GitHub secret after the workflow file is committed; this step is a one-time human action outside the automated scope.
- The anon/publishable key already in use by the application (`VITE_SUPABASE_PUBLISHABLE_KEY`) is the same key type used for the keepalive request — no new credentials are required.
- The existing codebase's orphaned-file audit will be performed against the current `src/` directory tree at implementation time; the exact set of files to remove is a discovery task during planning.
- Only one Supabase project is associated with this portfolio, so the keepalive secret will contain a single project entry.
- No notification system (Slack, email) is in scope for this feature; workflow failure is visible through GitHub Actions' built-in status indicators and optional email notifications configured in GitHub account settings.
