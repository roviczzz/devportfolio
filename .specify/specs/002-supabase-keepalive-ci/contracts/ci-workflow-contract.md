# Interface Contract: GitHub Actions CI Workflow

**Feature**: `002-supabase-keepalive-ci` | **Date**: 2026-10-13

## 1. Workflow Metadata & Triggers

- **File Location**: `.github/workflows/ci.yml`
- **Workflow Name**: `CI Quality Gates`
- **Runner**: `ubuntu-latest`

### Triggers
```yaml
on:
  push:
    branches:
      - main
      - '**'
  pull_request:
    branches:
      - main
```

### Concurrency
```yaml
concurrency:
  group: ${{ github.workflow }}-${{ github.ref }}
  cancel-in-progress: ${{ github.event_name == 'pull_request' }}
```

---

## 2. Job Pipeline Specification

### Job: `validate`
Executes on `ubuntu-latest` with the following ordered steps:

| Step # | Step Name | Action / Command | Failure Behavior |
|---|---|---|---|
| 1 | Checkout Repository | `actions/checkout@v4` | Aborts run |
| 2 | Setup Node.js | `actions/setup-node@v4`<br>`node-version: 20`<br>`cache: 'npm'` | Aborts run |
| 3 | Install Dependencies | `npm ci` | Aborts run if `package-lock.json` is out of sync |
| 4 | Lint & Code Quality | `npm run lint` | Fails job on any ESLint error or warning |
| 5 | Run Automated Tests | `npm test` | Fails job on any Vitest assertion failure |
| 6 | Compile & Build | `npm run build` | Fails job on TypeScript diagnostics or Vite build failures |

---

## 3. Invariants & Output Requirements

1. **Non-Negotiable Quality Gates**: All 3 verification commands (`npm run lint`, `npm test`, `npm run build`) must exit with code `0`.
2. **Deterministic Installs**: Must use `npm ci` (never `npm install`) to guarantee reproducible dependencies from `package-lock.json`.
3. **No Secret Requirements**: CI quality gates validate static source code and unit tests with mocked boundaries; no live Supabase secrets are required for the CI build or test suite.
