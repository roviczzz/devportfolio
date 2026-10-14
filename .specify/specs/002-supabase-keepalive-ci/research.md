# Research: Supabase Free Tier Keepalive & CI Hygiene

**Feature**: `002-supabase-keepalive-ci` | **Date**: 2026-10-13

## 1. Keepalive Execution Environment & Runtime

### Decision
Implement the keepalive action using a pure Python 3 script embedded in the GitHub Actions workflow (`ubuntu-latest`).

### Rationale
- `ubuntu-latest` GitHub Actions runners have Python 3 (3.10+) preinstalled in the base environment.
- The Python standard library modules (`urllib.request`, `urllib.error`, `json`, `os`, `sys`) provide all required capabilities (HTTP requests, JSON parsing, environment variable reading, exit codes) with **zero external dependencies**.
- Execution starts in 1-2 seconds with no `actions/setup-node`, `actions/setup-python`, `npm install`, or `pip install` overhead.
- Total job execution time is under 5 seconds, consuming less than 1 minute of GitHub Actions runner allowance per day (~30 minutes/month out of 2,000 free minutes).

### Alternatives Considered
- **Node.js script via actions/setup-node**: Rejected because setting up Node and running npm/node commands adds 10-20 seconds to runner startup and requires either checked-in node scripts or package overhead.
- **Shell script with curl + jq**: Rejected because JSON array parsing in bash with `jq` is brittle, handles multi-line strings poorly, and requires `jq` installation assumptions and complex quoting.
- **Third-party GitHub Action (e.g. Marketplace action)**: Rejected to avoid third-party supply-chain risks, token exposure, and potential abandonment. A self-contained workflow has zero external supply-chain risk.

---

## 2. Keepalive Target Endpoint: PostgREST vs. Auth Health

### Decision
Implement a **dual-endpoint ping strategy**: ping both `/rest/v1/` (PostgREST root) and `/auth/v1/health` (GoTrue Auth) for each configured Supabase project.

### Rationale
- **Inactivity Mechanism**: Supabase Free Tier projects pause after 7 consecutive days of inactivity. Supabase monitors PostgreSQL engine activity.
- **PostgREST (`/rest/v1/`)**: Requesting the root PostgREST endpoint with `apikey` and `Authorization: Bearer <anon_key>` queries PostgREST directly and accesses the database schema cache, verifying and touching database services as established in `wilhelmsendk/wake-up-supabase`.
- **Auth Health (`/auth/v1/health`)**: As used in `wake-up-supabase` (commit d19a777), `/auth/v1/health` returns `HTTP 200` with `{"version": "..."}` and confirms the project's Auth gateway is alive.
- **Dual Resilience**: Executing both pings ensures that even if Supabase changes how activity is tracked between Auth and PostgREST, both services receive authenticated traffic on every daily run, guaranteeing the inactivity timer is reset.

### Alternatives Considered
- **Only `/auth/v1/health`**: The reference repo `wake-up-supabase` noted that Supabase changed inactivity detection and that calling `/rest/v1/` performs a database request. Relying exclusively on Auth health could risk pause if Supabase stops counting Auth gateway pings as database activity.
- **Querying a specific table (e.g., `/rest/v1/about?select=id&limit=1`)**: While touching a real table guarantees a SQL query, it couples the keepalive script to a specific table name that may not exist if multiple projects or different schemas are used in `SUPABASE_PROJECTS_JSON`. The root `/rest/v1/` endpoint works universally for all Supabase projects using the standard anon key.

### Update (2026-10-14, Phase 8 verification) — decision reversed

Evidence gathered against the live project on 2026-10-14:

- `GET /rest/v1/` with the publishable key returns `401` with header `sb-error-code: UNAUTHORIZED_INVALID_API_KEY_TYPE`. Supabase deprecated public-key access to the OpenAPI root (changelog #42949, platform-wide since March 2026). The "works universally" assumption above no longer holds.
- Gateway-rejected requests (`401`) never reach Postgres and do not reset the inactivity timer.
- `/auth/v1/health` returns `200` but is answered by the Auth service without querying Postgres — a green run does not prevent pausing.
- `GET /rest/v1/about?select=*&limit=1` with the publishable key returns `200` and executes SQL (RLS evaluation runs inside the database) — verified as the probe that produces real database activity.

**Revised decision**: probe `/rest/v1/{table}?select=*&limit=1` (table from per-project `table` → `SUPABASE_TABLE` → default `about`, validated against `[A-Za-z_][A-Za-z0-9_]*`) plus `/auth/v1/health`. The table-coupling concern that previously rejected this alternative is addressed by making the table configurable per project and failing fast on unknown tables.

---

## 3. Workflow Schedule and Trigger Configuration

### Decision
Schedule the keepalive workflow at `06:00 UTC` daily (`cron: "0 6 * * *"`) with `workflow_dispatch` enabled for manual runs.

### Rationale
- Supabase pauses free-tier projects after 7 days of inactivity.
- Running daily (every 24 hours) provides a 6-day buffer against temporary GitHub Actions service disruptions.
- 06:00 UTC avoids the top-of-the-hour midnight UTC spike when GitHub Actions runner queues are congested.
- `workflow_dispatch` allows immediate developer verification upon setting repository secrets without waiting for the scheduled cron run.

### Alternatives Considered
- **Weekly cron (`0 6 * * 0`)**: Too fragile; if a weekly run fails or is skipped due to GitHub runner outages, the 7-day pause window may be exceeded before the next run.
- **Hourly cron**: Wasteful and unnecessary; drains Actions minutes for zero incremental benefit.

---

## 4. Secrets Structure: Dual Secret Architecture

### Decision
Support **dual secret input modes** in the keepalive workflow:
1. **Multi-project JSON array**: `SUPABASE_PROJECTS_JSON` secret containing an array of `{ name, url, anon_key }` objects.
2. **Individual secrets**: `SUPABASE_URL` and `SUPABASE_ANON_KEY` secrets for a single project.

The runner checks `SUPABASE_PROJECTS_JSON` first; if present and non-empty, it parses the JSON array. If not provided or empty, it falls back to inspecting `SUPABASE_URL` and `SUPABASE_ANON_KEY`, synthesizing a single-element list `[{"name": "default", "url": SUPABASE_URL, "anon_key": SUPABASE_ANON_KEY}]`. If neither is configured, the workflow fails fast with a descriptive error.

### Rationale
- Satisfies clarification requirement for dual support.
- Gives developers an easy single-project setup without requiring JSON formatting, while maintaining backwards-compatible support for multi-project setups per `wake-up-supabase`.
- Strict sanitization: `anon_key` is never logged or echoed to stdout/stderr. Only project name, sanitized URL, and HTTP response status codes are printed.

### Alternatives Considered
- **JSON array only**: Error-prone for developers unfamiliar with JSON formatting in GitHub Actions secrets.
- **Individual secrets only**: Breaks support for multi-project keepalive.

---

## 5. Automated Testing Framework: Vitest Integration

### Decision
Adopt **Vitest** as the unit testing framework with tests co-located in `src/` following the `.test.ts(x)` naming convention and an `npm test` script in `package.json`.

### Rationale
- Built specifically for Vite: shares plugins, resolve aliases, and TypeScript transforms without duplicate Babel/ts-jest configurations.
- Fast startup and near-instant feedback loop.
- Supports explicit imports (`import { describe, it, expect } from 'vitest'`), fully adhering to `"verbatimModuleSyntax": true` and strict TypeScript settings.
- Directly satisfies Constitution Principle II (Testing Standards), Principle V (Test-First Development), and spec requirement FR-011.

### Target Test Scope
1. **Route Integrity**: Unit tests verifying that all route definitions in `src/routes.tsx` map to resolvable, valid React components with expected paths and hierarchy.
2. **Form Validation Logic**: Extracted unit-testable validation functions covering:
   - Resume upload rules: PDF type constraint, file size constraint (<= 10 MB).
   - Category management rules: non-empty name, uniqueness/duplicate prevention.
   - URL & required field validation rules.

### Alternatives Considered
- **Jest**: Heavyweight, requires `ts-jest` or `@swc/jest`, custom module resolution, and struggles with Vite-native features.
- **Static analysis only (ESLint + tsc)**: Rejected in user clarifications; automated runtime tests for routes and validations are required.

---

## 6. Continuous Integration (CI) Workflow

### Decision
Implement a dedicated `.github/workflows/ci.yml` workflow triggered on pushes to all branches and pull requests targeting `main`.

### Pipeline Steps
1. Checkout source code (`actions/checkout@v4`).
2. Setup Node.js 20 (`actions/setup-node@v4`) with `cache: 'npm'`.
3. Clean dependency installation (`npm ci`).
4. Static code analysis and linting (`npm run lint`).
5. Automated test suite execution (`npm test`).
6. Production build compilation (`npm run build` → `tsc -b && vite build`).

### Rationale
- Enforces Constitution Principle I, II, IV, and V on every pull request and push.
- Prevents broken builds, TypeScript errors, lint warnings, or failing tests from being merged to `main`.
- Concurrency group `group: ${{ github.workflow }}-${{ github.ref }}` with `cancel-in-progress: true` on PRs cancels outdated pipeline runs, saving Actions minutes.

### Alternatives Considered
- **Single monolithic workflow combining keepalive and CI**: Rejected; keepalive is scheduled daily and independent of repository code changes, whereas CI is event-driven on code pushes/PRs.

---

## 7. Codebase Cleanup: Orphaned & Stale Artifacts

### Decision
Purge the following identified stale, orphaned, and temporary artifacts:
1. `public/localhost_Archive 26-07-04 09-59-42.har` (2.4 MB temporary HTTP archive file mistakenly committed).
2. `.gitlab-ci.yml` (Obsolete GitLab CI configuration, superseded by GitHub Actions).
3. `plan.md` in repository root (Obsolete legacy markdown file, superseded by `.specify/`).
4. `public/vite.svg` (Unused Vite default starter icon).
5. `src/assets/react.svg` (Unused React default starter icon).
6. `src/config/pinterest.ts` (Abandoned Pinterest API configuration not referenced anywhere).
7. `src/hooks/usePinterestPins.ts` (Abandoned Pinterest hook not imported by any component).
8. `src/data/` (Empty directory).

### Rationale
- Removing the 2.4 MB `.har` file eliminates unnecessary bloat from Git history and prevents it from being copied into `dist/` on build and deployed to Netlify.
- Eliminating `.gitlab-ci.yml` and root `plan.md` clarifies repository source of truth.
- Dead code removal satisfies Constitution Principle I.

---

## 8. Lint & Hook Remediation

### Decision
Resolve the two ESLint errors in existing components:
1. `src/components/PhotoCarousel.tsx`: Add `renderedImages.length` to the `useEffect` dependency array.
2. `src/components/WidgetCarousel.tsx`: Remove the synchronous `setActive(0)` state update from the `useEffect` body. Derive clamped index during rendering and synchronize spring animations to the clamped index.

### Rationale
- React 19 / ESLint `react-hooks/set-state-in-effect` and `react-hooks/exhaustive-deps` flag synchronous state changes inside effects as anti-patterns that trigger cascading re-renders.
- Resolving these allows `npm run lint` to pass with zero errors and zero warnings, meeting Constitution Principle I and quality gate requirements.

