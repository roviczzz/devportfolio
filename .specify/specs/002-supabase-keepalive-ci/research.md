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
Implement a **dual-endpoint ping strategy**: ping both `/rest/v1/` (PostgREST) and `/auth/v1/health` (GoTrue Auth) for each configured Supabase project.

### Rationale
- **Inactivity Mechanism**: Supabase Free Tier projects pause after 7 consecutive days of inactivity. Supabase monitors PostgreSQL engine activity.
- **PostgREST (`/rest/v1/`)**: Requesting the root PostgREST endpoint with `apikey` and `Authorization: Bearer <anon_key>` queries PostgREST directly and accesses the database schema cache, verifying and touching database services.
- **Auth Health (`/auth/v1/health`)**: As used in `wilhelmsendk/wake-up-supabase` (commit d19a777), `/auth/v1/health` returns `HTTP 200` with `{"version": "..."}` and confirms the project's Auth gateway is alive.
- **Dual Resilience**: Executing both pings ensures that even if Supabase changes how activity is tracked between Auth and PostgREST, both services receive authenticated traffic on every daily run, guaranteeing the inactivity timer is reset.

### Alternatives Considered
- **Only `/auth/v1/health`**: The reference repo `wake-up-supabase` noted in its README FAQ that Supabase changed inactivity detection and that calling `/rest/v1/` performs a database request. Relying exclusively on Auth health could risk pause if Supabase stops counting Auth gateway pings as database activity.
- **Querying a specific table (e.g., `/rest/v1/about?select=id&limit=1`)**: While touching a real table guarantees a SQL query, it couples the keepalive script to a specific table name that may not exist if multiple projects or different schemas are used in `SUPABASE_PROJECTS_JSON`. The root `/rest/v1/` endpoint works universally for all Supabase projects using the standard anon key.

---

## 3. Workflow Schedule and Trigger Configuration

### Decision
Schedule the workflow at `06:00 UTC` daily (`cron: "0 6 * * *"`) with `workflow_dispatch` enabled for manual runs.

### Rationale
- Supabase pauses free-tier projects after 7 days of inactivity.
- Running daily (every 24 hours) provides a 6-day buffer against temporary GitHub Actions service disruptions.
- 06:00 UTC avoids the top-of-the-hour midnight UTC spike when GitHub Actions runner queues are congested.
- `workflow_dispatch` allows immediate developer verification upon setting repository secrets without waiting for the scheduled cron run.

### Alternatives Considered
- **Weekly cron (`0 6 * * 0`)**: Too fragile; if a weekly run fails or is skipped due to GitHub runner outages, the 7-day pause window may be exceeded before the next run.
- **Hourly cron**: Wasteful and unnecessary; drains Actions minutes for zero incremental benefit.

---

## 4. Secrets Structure and Security Boundary

### Decision
Use a single repository secret named `SUPABASE_PROJECTS_JSON` with the format:
```json
[
  {
    "name": "devportfolio",
    "url": "https://xyzcompany.supabase.co",
    "anon_key": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
]
```

### Rationale
- Exact compatibility with `wilhelmsendk/wake-up-supabase`.
- Allows future extensibility if the developer manages multiple Supabase free-tier projects.
- The anon/publishable key has restricted privileges enforced by Postgres RLS, unlike the `service_role` key which must **never** be used for keepalive pings.
- The script strictly sanitizes output: `anon_key` is never logged or echoed to stdout/stderr. Only project name, sanitized URL, and HTTP response codes are printed.

### Alternatives Considered
- **Separate secrets (`SUPABASE_URL`, `SUPABASE_ANON_KEY`)**: Simpler for a single project, but breaks compatibility with the reference repository and does not support multi-project configurations.

---

## 5. Codebase Cleanup: Orphaned & Unnecessary Files

### Decision
Remove the following identified stale, orphaned, and temporary artifacts:
1. `public/localhost_Archive 26-07-04 09-59-42.har` (2.4 MB temporary HTTP archive file mistakenly committed into the public directory).
2. `public/vite.svg` (Unused Vite default starter icon).
3. `src/assets/react.svg` (Unused React default starter icon).
4. `src/config/pinterest.ts` (Abandoned Pinterest API configuration not referenced by any active component).
5. `src/hooks/usePinterestPins.ts` (Abandoned Pinterest hook not imported by any component).
6. `src/data/` (Empty directory).
7. `plan.md` in repository root (Obsolete early admin plan from repository bootstrap, superseded by `.specify/`).

### Rationale
- Stale files inflate repository clone size and production build artifacts (e.g., the 2.4 MB `.har` file is copied to `dist/` on build and deployed to Netlify!).
- Unreferenced config and hook files add cognitive overhead and violate Constitution Principle I.
- Root `plan.md` is out of date and conflicts with Spec Kit specifications.

### Alternatives Considered
- **Retain Pinterest files as "templates"**: Rejected because dead code violates Constitution Principle I. If Pinterest integration is desired in the future, it should follow the Spec Kit feature workflow.

---

## 6. Lint & Hook Remediation

### Decision
Resolve the two ESLint errors in existing components:
1. `src/components/PhotoCarousel.tsx`: Add `renderedImages.length` to the `useEffect` dependency array.
2. `src/components/WidgetCarousel.tsx`: Remove the synchronous `setActive(0)` state update from the `useEffect` body. Derive clamped index during rendering and let the spring animation synchronize to the clamped index.

### Rationale
- React 19 / ESLint `react-hooks/set-state-in-effect` and `react-hooks/exhaustive-deps` flag synchronous state changes inside effects as anti-patterns that trigger cascading re-renders.
- Resolving these allows `npm run lint` to pass with zero errors and zero warnings, meeting Constitution Principle I and quality gate requirements.

---

## 7. Verification & Route Testing Strategy

### Decision
Create a lightweight TypeScript validation/test script or test suite that validates:
1. All route definitions in `src/routes.tsx` map to existing, valid React components with default exports.
2. Form field validations across admin pages.
3. Supabase keepalive script logic (valid JSON parsing, missing secret detection, malformed URL handling).

### Rationale
- Satisfies Constitution Principle II and V without introducing heavyweight or fragile dependencies.
- Can be run as part of CI or local quality gates.
