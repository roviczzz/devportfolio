# Data Model: Supabase Keepalive & CI Hygiene

**Feature**: `002-supabase-keepalive-ci` | **Date**: 2026-10-13

## Entities & Schemas

### 1. `SupabaseProjectConfig`

Represents a configured Supabase project target provided via GitHub repository secrets.

| Field | Type | Required | Description | Validation Rules |
|---|---|---|---|---|
| `name` | `string` | No | Human-readable label for the project in logs | Defaults to `project-{index}` or `default` if omitted. Must not contain sensitive tokens. |
| `url` | `string` | Yes | Supabase base project URL | Must be a valid absolute URL with `https://` scheme. Trailing slash is stripped before appending subpaths. |
| `anon_key` | `string` | Yes | Supabase public anonymous or publishable key | Non-empty string (>= 20 chars). Must NEVER be logged. Must be an `anon` or publishable key, never `service_role`. |
| `table` | `string` | No | Table probed by the keepalive table read | Defaults to `SUPABASE_TABLE` secret, then `about`. Must match `[A-Za-z_][A-Za-z0-9_]*` (fail-fast otherwise). |

#### Example
```json
[
  {
    "name": "devportfolio",
    "url": "https://wiwqbkijdzfyndyvmpky.supabase.co",
    "anon_key": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
]
```

---

### 2. `SecretEnvironment`

Represents the dual secret configuration input modes available in GitHub Actions.

| Mode | Secret Name(s) | Description | Priority |
|---|---|---|---|
| **Multi-Project Array** | `SUPABASE_PROJECTS_JSON` | Stringified JSON array of `SupabaseProjectConfig` objects | Primary (evaluated first). If present and non-empty, parsed directly. |
| **Individual Secrets** | `SUPABASE_URL`<br>`SUPABASE_ANON_KEY` | Distinct key/value secrets for a single project | Fallback. Used if `SUPABASE_PROJECTS_JSON` is missing or empty. |

#### Ingestion State Machine
```mermaid
stateDiagram-v2
    [*] --> Ingestion: Workflow begins
    Ingestion --> CheckProjectsJson: Read SUPABASE_PROJECTS_JSON
    CheckProjectsJson --> ParseJson: Value is non-empty
    CheckProjectsJson --> CheckIndividual: Value is null or empty
    ParseJson --> Validated: Valid JSON array of >=1 project
    ParseJson --> FailFast: Invalid JSON or empty array
    CheckIndividual --> SynthesizeConfig: Both SUPABASE_URL & SUPABASE_ANON_KEY set
    CheckIndividual --> FailFast: Neither secret mode provided
    SynthesizeConfig --> Validated: [ { name: 'default', url, anon_key } ]
    Validated --> ExecuteProbes: Run keepalive pings
    FailFast --> Terminated: Print error & Exit code 1
```

---

### 3. `PingTarget`

Represents an individual HTTP probe target executed against a configured Supabase project.

| Field | Type | Description |
|---|---|---|
| `endpoint_path` | `string` | Subpath appended to `url` (`/rest/v1/{table}?select=*&limit=1` or `/auth/v1/health`) |
| `method` | `string` | HTTP verb (`GET`) |
| `headers` | `Record<string, string>` | `{"apikey": anon_key, "Authorization": "Bearer " + anon_key}` |
| `timeout_seconds` | `number` | Per-request timeout limit (20 seconds) |

---

### 4. `PingResult`

Represents the result of a single keepalive probe.

| Field | Type | Description |
|---|---|---|
| `project_name` | `string` | Project identifier |
| `target_url` | `string` | Target endpoint URL (without secret tokens) |
| `status_code` | `number` | HTTP response status code (e.g., 200, 204, 401, 500) |
| `is_success` | `boolean` | `true` if `200 <= status_code < 300` |
| `error_message` | `string \| null` | Sanitized error reason or network exception message |
| `timestamp` | `string` | ISO 8601 UTC timestamp of execution |

---

### 5. `ValidationRuleSet`

Represents unit-testable validation constraints across portfolio administrative operations.

| Domain | Rule Name | Input Type | Validation Criteria | Error Outcome |
|---|---|---|---|---|
| **Resume Upload** | `validateResumeFile` | `{ name: string, type: string, size: number }` | MIME must be `application/pdf` or filename end with `.pdf`; byte size must be $\le 10 \times 1024 \times 1024$ (10 MB) | `'Only PDF files are allowed.'` / `'File must be under 10MB.'` |
| **Category Management** | `validateCategoryName` | `string`, `string[]` | Trimmed string length must be $\ge 1$; case-insensitive non-duplicate against `existing` | `'Category name cannot be empty'` / `'A category with this name already exists'` |
| **Project URL** | `validateProjectUrl` | `string` | Must parse as an absolute `https://` URL | Returns `false` on invalid or malformed input |

> **Note**: Route-map integrity is asserted directly in `src/routes.test.ts`; there is no `validateRouteMap` export in `src/utils/validations.ts`.

---

### 6. `OrphanedArtifact`

Represents a stale, unreferenced, or temporary file identified for removal during codebase hygiene cleanup.

| Repository Path | Category | Approximate Size | Remediation |
|---|---|---|---|
| `public/localhost_Archive 26-07-04 09-59-42.har` | `temporary_dump` | ~2.4 MB | Delete file from repo and git |
| `.gitlab-ci.yml` | `stale_ci` | ~1.0 KB | Delete file (superseded by GitHub Actions) |
| `plan.md` (repository root) | `deprecated_plan` | ~2.0 KB | Delete file (superseded by `.specify/`) |
| `public/vite.svg` | `unused_asset` | ~1.5 KB | Delete file |
| `src/assets/react.svg` | `unused_asset` | ~4.1 KB | Delete file |
| `src/config/pinterest.ts` | `dead_code` | ~1.2 KB | Delete file |
| `src/hooks/usePinterestPins.ts` | `dead_code` | ~2.8 KB | Delete file |
| `src/data/` | `dead_directory` | 0 B | Remove directory |

