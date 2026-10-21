# Tasks

## 1. Configure GitLab CI Core Structure & Cache

- [x] 1.1 Update `.gitlab-ci.yml` stages (`test`, `deploy`, `maintenance`), default image (`node:20`), and global `.npm/` caching configuration, verifying YAML syntax with a parser.
- [x] 1.2 Define top-level workflow rules to prevent duplicate pipelines between branch pushes and merge requests, verifying correct rule combinations against GitLab CI specification.

## 2. Quality Gates & Pages Deployment Jobs

- [x] 2.1 Implement `lint` job under stage `test` running `npm ci --cache .npm --prefer-offline` and `npm run lint`, verifying command matches `package.json`.
- [x] 2.2 Implement `test` job under stage `test` running `npm ci --cache .npm --prefer-offline` and `npm test`, verifying command matches `package.json`.
- [x] 2.3 Update `pages` job under stage `deploy` on default branch to build the project and publish `dist`, verifying output path and build script.

## 3. Supabase Keepalive Maintenance Job

- [x] 3.1 Implement `wake-up-supabase` job under stage `maintenance` with `python:3-slim` image, triggered only on schedule and manual dispatch.
- [x] 3.2 Port Python keepalive script and variable bindings (`SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_PROJECTS_JSON`, `SUPABASE_TABLE`) from `.github/workflows/wake-up-supabase.yml`.

## 4. Validation

- [x] 4.1 Validate complete `.gitlab-ci.yml` syntax and stage flow against project requirements.
