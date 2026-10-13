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

## Scenario 1: Local Keepalive Script Verification

Prove that the keepalive logic executes, parses the JSON configuration, pings the configured Supabase endpoints, and handles failure cleanly.

### Setup
Export a temporary test payload in PowerShell (replace with real or test credentials):
```powershell
$env:SUPABASE_PROJECTS_JSON = '[{"name":"portfolio-test","url":"https://wiwqbkijdzfyndyvmpky.supabase.co","anon_key":"YOUR_ANON_KEY"}]'
```

### Run
Execute the Python keepalive command:
```powershell
python3 -c "
import json, os, urllib.request, urllib.error, sys
data = os.environ.get('SUPABASE_PROJECTS_JSON', '[]')
projects = json.loads(data)
for proj in projects:
    url = proj['url'].rstrip('/')
    key = proj['anon_key']
    for ep in ['/rest/v1/', '/auth/v1/health']:
        req = urllib.request.Request(f'{url}{ep}', headers={'apikey': key, 'Authorization': f'Bearer {key}'})
        with urllib.request.urlopen(req, timeout=10) as res:
            print(f'✅ {ep}: {res.getcode()}')
"
```

### Expected Outcome
- Console outputs:
  ```text
  ✅ /rest/v1/: 200
  ✅ /auth/v1/health: 200
  ```
- Process exits with code `0`.

---

## Scenario 2: Error Handling & Fast Failure Verification

Prove that missing or invalid secrets immediately fail with clear errors and non-zero exit codes.

### Run (Missing Secret)
```powershell
$env:SUPABASE_PROJECTS_JSON = ""
python3 -c "import os, sys; sys.exit(0 if os.environ.get('SUPABASE_PROJECTS_JSON') else 1)"
```

### Expected Outcome
- Process exits with code `1`.

### Run (Malformed JSON)
```powershell
$env:SUPABASE_PROJECTS_JSON = "INVALID_JSON_STRING"
python3 -c "
import json, os, sys
try:
    json.loads(os.environ['SUPABASE_PROJECTS_JSON'])
except Exception as e:
    print(f'❌ Could not parse JSON: {e}')
    sys.exit(1)
"
```

### Expected Outcome
- Console displays `❌ Could not parse JSON: ...`.
- Process exits with code `1`.

---

## Scenario 3: GitHub Actions End-to-End Run

Prove that the automated workflow runs successfully in GitHub Actions.

### Steps
1. Navigate to the GitHub repository: `Settings → Secrets and variables → Actions`.
2. Create or verify the secret named `SUPABASE_PROJECTS_JSON`.
3. Paste the JSON matching [contracts/supabase-projects-json-schema.json](contracts/supabase-projects-json-schema.json).
4. Go to the **Actions** tab in GitHub.
5. Select the **Wake Up Supabase** workflow.
6. Click **Run workflow** (via `workflow_dispatch`).

### Expected Outcome
- Workflow job `ping-projects` completes with green status checkmark.
- Logs display:
  ```text
  📦 Found 1 Supabase project(s).
  🌐 Pinging PostgREST: devportfolio
  ✅ HTTP 200 — PostgREST is awake.
  🌐 Pinging Auth Health: devportfolio
  ✅ HTTP 200 — Auth service is healthy.
  ```
- Zero secret values are exposed in log output.

---

## Scenario 4: Codebase Cleanliness & Quality Gates

Prove that unnecessary files are purged and the project passes strict lint and build verification.

### Run Verification Commands
```powershell
# 1. Verify ESLint passes with 0 errors and 0 warnings
npm run lint

# 2. Verify TypeScript strict typecheck & Vite build succeed
npm run build
```

### Expected Outcome
- `npm run lint` completes with `0 problems`.
- `npm run build` completes with `built in ...s` and zero TypeScript diagnostics.
- Purged files (`.har`, unused `.svg`, dead `pinterest` code) no longer exist in the working tree.
