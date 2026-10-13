# Data Model: Supabase Keepalive & CI Hygiene

**Feature**: `002-supabase-keepalive-ci` | **Date**: 2026-10-13

## Entities & Schemas

### 1. `SupabaseProjectConfig`

Represents a configured Supabase project target stored within the GitHub repository secret `SUPABASE_PROJECTS_JSON`.

| Field | Type | Required | Description | Validation Rules |
|---|---|---|---|---|
| `name` | `string` | No | Human-readable label for the project in logs | Defaults to `project-{index}` if empty. Must not contain sensitive tokens. |
| `url` | `string` | Yes | Supabase base project URL | Must be a valid absolute URL with `https://` scheme. Trailing slash is stripped before appending paths. |
| `anon_key` | `string` | Yes | Supabase public anonymous or publishable key | Non-empty string. Must NEVER be logged. Must be an `anon` or publishable key, not `service_role`. |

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

### 2. `PingTarget`

Represents an individual HTTP probe target executed against a configured Supabase project.

| Field | Type | Description |
|---|---|---|
| `endpoint_path` | `string` | Subpath appended to `url` (`/rest/v1/` or `/auth/v1/health`) |
| `method` | `string` | HTTP verb (`GET`) |
| `headers` | `Record<string, string>` | `{"apikey": anon_key, "Authorization": "Bearer " + anon_key}` |
| `timeout_seconds` | `number` | Per-request timeout limit (20 seconds) |

---

### 3. `PingResult`

Represents the result of a single keepalive probe.

| Field | Type | Description |
|---|---|---|
| `project_name` | `string` | Project identifier |
| `target_url` | `string` | Target endpoint URL (without secret tokens) |
| `status_code` | `number` | HTTP response status code (e.g., 200, 204, 401, 500) |
| `is_success` | `boolean` | `true` if `200 <= status_code < 300` |
| `error_message` | `string \| null` | Sanitized error reason or network exception message |
| `timestamp` | `string` | ISO 8601 UTC timestamp of execution |

#### State Transitions
```mermaid
stateDiagram-v2
    [*] --> Initialized: Read JSON config
    Initialized --> ValidatingConfig: Parse projects array
    ValidatingConfig --> Failed: Missing URL or Key / Invalid JSON
    ValidatingConfig --> Pinging: Config valid
    Pinging --> ProbingPostgREST: Request /rest/v1/
    ProbingPostgREST --> ProbingAuth: Status 2xx received
    ProbingPostgREST --> Failed: HTTP non-2xx or Timeout
    ProbingAuth --> Succeeded: Status 2xx received
    ProbingAuth --> Failed: HTTP non-2xx or Timeout
    Succeeded --> [*]: Exit code 0
    Failed --> [*]: Exit code 1
```

---

### 4. `OrphanedArtifact`

Represents a stale, unreferenced, or temporary file identified for removal during codebase hygiene cleanup.

| Field | Type | Description | Values / Examples |
|---|---|---|---|
| `file_path` | `string` | Repository-relative path | `public/localhost_Archive 26-07-04 09-59-42.har` |
| `category` | `enum` | Categorization of why file is unneeded | `temporary_dump`, `unused_asset`, `dead_code`, `deprecated_plan` |
| `size_bytes` | `number` | File size on disk | e.g. 2,450,000 bytes |
| `status` | `enum` | Action status | `identified` → `removed` → `build_verified` |

#### Identified Deletion Inventory
1. `public/localhost_Archive 26-07-04 09-59-42.har` (`temporary_dump`, ~2.4 MB)
2. `public/vite.svg` (`unused_asset`, ~1.5 KB)
3. `src/assets/react.svg` (`unused_asset`, ~4.1 KB)
4. `src/config/pinterest.ts` (`dead_code`, ~1.2 KB)
5. `src/hooks/usePinterestPins.ts` (`dead_code`, ~2.8 KB)
6. `src/data/` (`dead_code` / empty folder)
7. `plan.md` (root) (`deprecated_plan`, ~2.0 KB)
