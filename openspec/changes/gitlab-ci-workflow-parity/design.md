# Design

## Context

See `proposal.md` for background and motivation. The project is a React 19 + TypeScript SPA built with Vite. It uses Vitest for testing and ESLint for linting. In GitHub Actions, `.github/workflows/ci.yml` runs `npm ci`, `npm run lint`, `npm test`, and `npm run build`. In addition, `.github/workflows/wake-up-supabase.yml` runs a Python keepalive script on a daily schedule (`0 6 * * *`) and via manual trigger. The current `.gitlab-ci.yml` only runs `npm install` and `npm run build` on a single `create-pages` job.

## Goals / Non-Goals

**Goals:**
- Provide full CI workflow parity between GitHub Actions and GitLab CI.
- Split GitLab CI pipeline into clear stages: `test`, `deploy`, and `maintenance`.
- Implement npm dependency caching (`.npm/` path keyed by `package-lock.json`) to minimize pipeline execution times.
- Implement workflow rules to prevent duplicate pipelines for branch pushes that have open merge requests.
- Deploy the production build to GitLab Pages on the default branch (`main`).
- Support scheduled and manual execution of the Supabase keepalive probe using `python:3-slim`.

**Non-Goals:**
- Replacing or modifying existing GitHub Actions workflows.
- Deploying preview/review apps for every merge request.
- Managing GitLab runner infrastructure (assumes shared or standard Docker-based GitLab runners).

## Decisions

### 1. Separate Jobs for Lint, Test, and Pages Deployment
- **Decision**: Split the CI workflow into distinct jobs (`lint` and `test` in stage `test`, `pages` in stage `deploy`).
- **Rationale**: Isolating linting and unit testing allows parallel execution and gives immediate visual feedback on which check failed. Deploy only triggers if all test stage jobs succeed.
- **Alternatives Considered**: Combining all steps in a single job (as done in GitHub's `validate` job). While faster to start, it fails to distinguish between lint and test failures at a glance in GitLab's pipeline visualization.

### 2. Global npm Cache Strategy
- **Decision**: Configure a global `cache` block pointing to `.npm/` with key based on `package-lock.json`, and run `npm ci --cache .npm --prefer-offline`.
- **Rationale**: Reduces external network fetches and speeds up dependency installation across jobs.
- **Alternatives Considered**: Caching `node_modules/` directly. Caching `node_modules` can cause subtle binary mismatch or corruption issues across container restarts and runner architectures.

### 3. Pipeline Workflow Rules
- **Decision**: Define a top-level `workflow:rules` block to distinguish between schedule/web maintenance events, merge request events, and branch pushes, while suppressing branch pipelines if an MR is open.
- **Rationale**: Avoids running redundant duplicate pipelines (one for the branch push, one for the merge request).
- **Alternatives Considered**: Relying on individual job `rules`. Top-level workflow rules are cleaner, prevent whole duplicate pipeline generation, and save runner compute minutes.

### 4. Supabase Keepalive Integration
- **Decision**: Execute the keepalive probe script as an inline script under a dedicated `wake-up-supabase` job using image `python:3-slim`.
- **Rationale**: Keeps `.gitlab-ci.yml` self-contained and avoids introducing new script files or external dependencies. The script requires only the standard library (`json`, `urllib.request`, `os`, `re`, `sys`).
- **Alternatives Considered**: Extracting to an external script file (e.g. `scripts/wake_up_supabase.py`). While modular, keeping it inline matches the existing pattern in `.github/workflows/wake-up-supabase.yml`.

## Risks / Trade-offs

- **[Risk] Missing GitLab CI/CD Variables**: If variables `SUPABASE_URL` and `SUPABASE_ANON_KEY` are not set in the GitLab project settings, scheduled maintenance jobs will fail.
  - *Mitigation*: The script includes clear error reporting when required environment variables are absent.
- **[Risk] Cache Invalidation Latency**: Caching `.npm/` across multiple parallel jobs may result in concurrent cache uploads.
  - *Mitigation*: The jobs use `package-lock.json` as the key, ensuring immutable cache entries per dependency lockfile.
