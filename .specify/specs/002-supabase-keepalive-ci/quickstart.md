# Quickstart & Validation Guide: Supabase Keepalive & CI Hygiene

**Feature**: `002-supabase-keepalive-ci` | **Date**: 2026-10-13

## Prerequisites

1. **Node.js**: v20 or higher installed locally.
2. **Python**: v3.10 or higher installed locally (for testing the keepalive script locally).
3. **GitHub Repository Access**: Admin/maintainer permissions to configure GitHub Secrets.
4. **Supabase Credentials**:
   - Supabase project URL (`https://<project-ref>.supabase.co`)
   - Supabase `anon` / publishable key (`eyJ...` or `sb_publishable_...`)

---

## Scenario 1: Local Keepalive Script Verification (Dual Modes)

Prove that the keepalive logic executes, parses configuration in both modes, pings the configured Supabase endpoints, and handles failures cleanly.

### Mode A: Multi-Project JSON (`SUPABASE_PROJECTS_JSON`)
Export a test payload in PowerShell:
```powershell
$env:SUPABASE_PROJECTS_JSON = '[{"name":"portfolio-test","url":"https://wiwqbkijdzfyndyvmpky.supabase.co","anon_key":"YOUR_ANON_KEY"}]'
$env:SUPABASE_URL = ''
$env:SUPABASE_ANON_KEY = ''
```

Execute Python keepalive runner:
```powershell
python -c "
import json, os, urllib.request, sys
raw_json = os.environ.get('SUPABASE_PROJECTS_JSON', '').strip()
url = os.environ.get('SUPABASE_URL', '').strip()
key = os.environ.get('SUPABASE_ANON_KEY', '').strip()
if raw_json:
    projects = json.loads(raw_json)
elif url and key:
    projects = [{'name': 'default', 'url': url, 'anon_key': key}]
else:
    sys.exit(1)

for proj in projects:
    p_url = proj['url'].rstrip('/')
    p_key = proj['anon_key']
    table = proj.get('table') or os.environ.get('SUPABASE_TABLE') or 'about'
    for ep in [f'/rest/v1/{table}?select=*&limit=1', '/auth/v1/health']:
        req = urllib.request.Request(f'{p_url}{ep}', headers={'apikey': p_key, 'Authorization': f'Bearer {p_key}'})
        with urllib.request.urlopen(req, timeout=20) as res:
            print(f'✅ {ep}: {res.getcode()}')
"
```

> **Amendment (2026-10-14)**: The probe was changed from the PostgREST root (`/rest/v1/`) to a real table read. Supabase deprecated public-key access to the OpenAPI root (changelog #42949 — `401 UNAUTHORIZED_INVALID_API_KEY_TYPE`), and neither that 401 nor `/auth/v1/health` reaches Postgres, so they cannot reset the database inactivity timer. Default table is `about`; override per project via `table` in `SUPABASE_PROJECTS_JSON` or the optional `SUPABASE_TABLE` secret.

### Mode B: Single Project Fallback (`SUPABASE_URL` + `SUPABASE_ANON_KEY`)
```powershell
$env:SUPABASE_PROJECTS_JSON = ''
$env:SUPABASE_URL = 'https://wiwqbkijdzfyndyvmpky.supabase.co'
$env:SUPABASE_ANON_KEY = 'YOUR_ANON_KEY'
```
Run the same command above to confirm fallback resolution works.

### Expected Outcome
- Console outputs:
  ```text
  ✅ /rest/v1/about?select=*&limit=1: 200
  ✅ /auth/v1/health: 200
  ```
- Process exits with code `0`.

---

## Scenario 2: Error Handling & Fast Failure Verification

Prove that missing or invalid secrets immediately fail with clear errors and non-zero exit codes.

### Run (Missing Credentials)
```powershell
$env:SUPABASE_PROJECTS_JSON = ""
$env:SUPABASE_URL = ""
$env:SUPABASE_ANON_KEY = ""
python -c "
import os, sys
has_creds = bool(os.environ.get('SUPABASE_PROJECTS_JSON') or (os.environ.get('SUPABASE_URL') and os.environ.get('SUPABASE_ANON_KEY')))
if not has_creds:
    print('❌ No credentials found')
    sys.exit(1)
"
```
*Expected*: Prints `❌ No credentials found` and exits with code `1`.

### Run (Malformed JSON)
```powershell
$env:SUPABASE_PROJECTS_JSON = "MALFORMED_JSON_STRING"
python -c "
import json, os, sys
try:
    json.loads(os.environ['SUPABASE_PROJECTS_JSON'])
except Exception as e:
    print(f'❌ JSON parse error: {e}')
    sys.exit(1)
"
```
*Expected*: Prints `❌ JSON parse error: ...` and exits with code `1`.

---

## Scenario 3: Automated Unit Testing Suite (Vitest)

Prove that unit tests for routes and validations execute and pass cleanly.

### Run Command
```powershell
npm test
```

### Expected Outcome
- Vitest runs test suites (`src/routes.test.ts`, `src/utils/validations.test.ts`).
- All tests pass with zero failures:
  ```text
  ✓ src/routes.test.ts (5 tests)
  ✓ src/utils/validations.test.ts (8 tests)

  Test Files  2 passed (2)
       Tests  13 passed (13)
  ```
- Process exits with code `0`.

> Counts mirror the invariant/scenario rows in `contracts/testing-contract.md` (5 route invariants; 8 validation scenarios: 3 `validateResumeFile`, 3 `validateCategoryName`, 2 `validateProjectUrl`). The exact per-file test count may differ if assertions are grouped; the suite MUST pass with zero failures.

---

## Scenario 4: CI Quality Gates Verification

Prove that all quality gates required by the CI workflow pass locally before pushing.

### Run Quality Gates
```powershell
npm run lint
npm test
npm run build
```

### Expected Outcome
- `npm run lint` completes with `0 problems` (zero errors, zero warnings).
- `npm test` completes with all unit tests passing.
- `npm run build` (`tsc -b && vite build`) compiles with zero TypeScript diagnostics.

---

## Scenario 5: Codebase Cleanliness Verification

Prove that all stale, orphaned, and non-source clutter items have been purged.

### Check Files
Verify that the following files do NOT exist in the repository:
- `public/localhost_Archive 26-07-04 09-59-42.har`
- `.gitlab-ci.yml`
- Root `plan.md`
- `src/config/pinterest.ts`
- `src/hooks/usePinterestPins.ts`
- `public/vite.svg`
- `src/assets/react.svg`

---

## Scenario 6: GitHub Actions End-to-End Verification

### Keepalive Workflow (`wake-up-supabase.yml`)

**Manual-trigger verification procedure** (validate secret configuration immediately after setup, without waiting for the scheduled `0 6 * * *` run):

1. In repository settings: `Settings → Secrets and variables → Actions`.
2. Configure **either** `SUPABASE_PROJECTS_JSON` (multi-project JSON array) **or** both `SUPABASE_URL` + `SUPABASE_ANON_KEY` (single-project fallback). `SUPABASE_PROJECTS_JSON` takes precedence when both are present.
3. Dispatch the workflow manually — pick one:
   - **UI**: GitHub → `Actions` tab → select `Wake Up Supabase` in the left sidebar → `Run workflow` dropdown → choose the branch → `Run workflow`.
   - **CLI**: `gh workflow run wake-up-supabase.yml` (optionally add `--ref <branch>`).
4. Open the triggered run and confirm the `Ping Supabase endpoints` job completes with a green status checkmark and logs `OK /rest/v1/about?select=*&limit=1: 200` and `OK /auth/v1/health: 200`, ending in `All Supabase keepalive probes succeeded.` and exit code `0`.
5. Verify the log never prints the anon key (FR-003).

### CI Workflow (`ci.yml`)
1. Push branch to remote.
2. In GitHub Actions, observe `CI Quality Gates` workflow run.
3. Confirm jobs run: lint, test, build with green status checkmark.

