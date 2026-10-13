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

## 2. Environment Variables & Secrets Contract

The workflow supports dual configuration modes supplied via GitHub repository secrets:

| Variable | Source | Required | Description |
|---|---|---|---|
| `SUPABASE_PROJECTS_JSON` | `${{ secrets.SUPABASE_PROJECTS_JSON }}` | Conditional | JSON string array of `{name, url, anon_key}` objects. |
| `SUPABASE_URL` | `${{ secrets.SUPABASE_URL }}` | Conditional | Fallback: single project URL (e.g. `https://xyz.supabase.co`). |
| `SUPABASE_ANON_KEY` | `${{ secrets.SUPABASE_ANON_KEY }}` | Conditional | Fallback: single project anon or publishable key. |

*Requirement*: Either `SUPABASE_PROJECTS_JSON` is populated OR both `SUPABASE_URL` and `SUPABASE_ANON_KEY` are populated. If neither condition is met, the job fails immediately.

---

## 3. Ingestion & Execution Contract

### Step 1: Configuration Ingestion & Resolution (Python 3)
```python
# Pseudo-contract for config resolution:
projects_json = os.environ.get("SUPABASE_PROJECTS_JSON", "").strip()
url = os.environ.get("SUPABASE_URL", "").strip()
key = os.environ.get("SUPABASE_ANON_KEY", "").strip()

if projects_json:
    try:
        projects = json.loads(projects_json)
        if not isinstance(projects, list) or len(projects) == 0:
            raise ValueError("SUPABASE_PROJECTS_JSON must be a non-empty array.")
    except Exception as e:
        print(f"❌ Failed to parse SUPABASE_PROJECTS_JSON: {e}")
        sys.exit(1)
elif url and key:
    projects = [{"name": "default", "url": url, "anon_key": key}]
else:
    print("❌ No Supabase credentials configured.")
    print("Please set either SUPABASE_PROJECTS_JSON or both SUPABASE_URL and SUPABASE_ANON_KEY in repository secrets.")
    sys.exit(1)
```

### Step 2: Probe Execution per Project
For each configured project:
1. Normalize URL: strip trailing slashes (`url.rstrip('/')`).
2. Validate non-empty URL and `anon_key` (>= 20 chars).
3. Ping PostgREST root (`/rest/v1/`) with headers:
   - `apikey: {anon_key}`
   - `Authorization: Bearer {anon_key}`
4. Ping GoTrue Auth Health (`/auth/v1/health`) with headers:
   - `apikey: {anon_key}`
   - `Authorization: Bearer {anon_key}`
5. If both return status $200 \le \text{status} < 300$, report success for the project.
6. If any status $\ge 300$, network timeout, or connection refusal occurs:
   - Log descriptive error without leaking secret tokens.
   - Record job-level error (`has_error = True`).

### Step 3: Exit Status
- If `has_error == False`: Exit code `0` (GitHub Actions displays green success).
- If `has_error == True`: Exit code `1` (GitHub Actions displays red failure, alerting the maintainer).

