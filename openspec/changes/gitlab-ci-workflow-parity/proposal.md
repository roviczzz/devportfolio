# Proposal

## Why

The repository currently defines robust CI quality gates and automated maintenance jobs in GitHub Actions (`.github/workflows/ci.yml` and `.github/workflows/wake-up-supabase.yml`), but `.gitlab-ci.yml` only contains a basic build and deployment job. Establishing feature parity across GitHub and GitLab ensures that commits, pull/merge requests, and scheduled maintenance tasks run consistently and reliably on GitLab without regressions or redundant pipeline executions.

## What Changes

- Add automated code quality verification (`lint` using `eslint` and `test` using `vitest`) to `.gitlab-ci.yml`.
- Add caching for `.npm/` dependencies keyed on `package-lock.json` to optimize pipeline duration.
- Add workflow rules to prevent duplicate pipelines when merge requests are opened for feature branches.
- Retain GitLab Pages deployment for production builds (`npm run build`) targeting `dist/` on the default branch.
- Add scheduled and manual maintenance execution for Supabase keepalive pinging (`wake-up-supabase`) using a Python environment and environment variables matching repository secrets.

## Capabilities

### New Capabilities
- `ci-cd-pipelines`: Automated continuous integration quality checks (lint, test, build/deploy) and scheduled maintenance workflows across repository platforms.

### Modified Capabilities
<!-- None -->

## Impact

- **Affected Files**: `.gitlab-ci.yml`
- **Dependencies & Runners**: Standard GitLab Shared Runners running Docker (Node 20 and Python 3 slim).
- **Environment Variables**: GitLab CI/CD variables `SUPABASE_URL`, `SUPABASE_ANON_KEY`, and optional `SUPABASE_PROJECTS_JSON` and `SUPABASE_TABLE` are needed for scheduled keepalive runs.
