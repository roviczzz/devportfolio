# Interface Contract: GitHub Actions Keepalive Workflow

**Feature**: `002-supabase-keepalive-ci` | **Date**: 2026-10-13

## 1. Workflow Metadata & Triggers

- **File Location**: `.github/workflows/wake-up-supabase.yml`
- **Workflow Name**: `Wake Up Supabase`
- **Runner**: `ubuntu-latest`

### Triggers
```yaml
on:
  schedule:
    - cron: "0 6 * * *"   # Daily at 06:00 UTC
  workflow_dispatch:       # Manual trigger via GitHub UI / CLI
```

---

## 2. Environment Variables & Secrets

| Variable | Source | Required | Description |
|---|---|---|---|
| `SUPABASE_PROJECTS_JSON` | `${{ secrets.SUPABASE_PROJECTS_JSON }}` | Yes | JSON string array containing project credentials. |

---

## 3. Execution Contract & Behavior

### Step 1: Secret Existence Check
```bash
if [ -z "$SUPABASE_PROJECTS_JSON" ]; then
  echo "❌ Secret SUPABASE_PROJECTS_JSON is not set."
  echo "Go to Settings → Secrets and variables → Actions and add it."
  exit 1
fi
```

### Step 2: Payload Parsing & Validation
- Parse `$SUPABASE_PROJECTS_JSON` using standard Python `json.loads`.
- If invalid JSON, print parsing error (without leaking raw secret content) and exit with code `1`.
- If array is empty, print warning and exit with code `0` or `1`.

### Step 3: Project Probe Execution
For each entry in the projects array:
1. Extract `url`, `anon_key`, and optional `name`.
2. Normalize URL (strip trailing slashes).
3. Validate presence of `url` and `anon_key`. If missing, log failure and flag job failure.
4. Issue HTTP GET to `{url}/rest/v1/` with headers:
   - `apikey: {anon_key}`
   - `Authorization: Bearer {anon_key}`
5. Issue HTTP GET to `{url}/auth/v1/health` with headers:
   - `apikey: {anon_key}`
   - `Authorization: Bearer {anon_key}`
6. If both endpoints return `2xx` (200, 204), log success.
7. If any endpoint returns non-2xx or raises connection/timeout error:
   - Log error with HTTP status or exception message.
   - Set `has_error = True`.
   - Never print `anon_key` in the log.

### Step 4: Exit Code
- If `has_error == False`: Exit with code `0` (GitHub Actions check succeeds / green checkmark).
- If `has_error == True`: Exit with code `1` (GitHub Actions fails / red X, alerting maintainer).
