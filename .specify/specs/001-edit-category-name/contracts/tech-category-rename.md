# Contract: Tech Category Rename

Data-layer contract between the Admin Tech Stack page and Supabase. See [data-model.md](../data-model.md) for entity details and [quickstart.md](../quickstart.md) for how to verify each outcome.

## Tables

| Table | Columns used | RLS |
|-------|--------------|-----|
| `public.tech_categories` | `id` (uuid PK), `name` (text), `sort_order` (int) | Public SELECT; authenticated admin ALL |
| `public.tech_stack` | `id` (uuid PK), `name` (text), `category` (text), `icon_url` (text) | Public SELECT; authenticated admin ALL |

## Rename operation (client-side, single user action)

1. **Validate**: trimmed `newName` is non-empty; no other `tech_categories` row has `name` equal to `newName` (case-insensitive). Reject before any write.
2. **Update category**: `tech_categories` row (matched by `id`) → `name = newName`.
3. **Update references**: every `tech_stack` row with `category = oldName` → `category = newName`.
4. **Reload**: re-query both tables so the admin page reflects persisted state. Show success toast on success; on any failure show error toast and reload to resync.

## Success criteria

- `tech_categories.name = newName` for the renamed category; its `sort_order` unchanged.
- Every `tech_stack` row that had `category = oldName` now has `category = newName`.
- No other rows are modified (FR-006: item content, in-category order, and overall category order untouched).

## Failure modes

| Condition | Behavior |
|-----------|----------|
| Duplicate name (case-insensitive) | Rejected before writes; zero rows modified; clear error message |
| Empty / whitespace-only name | Rejected before writes; zero rows modified; clear error message |
| Network / store error mid-operation | Partial update possible; error surfaced and page reloaded (re-query) so the UI reflects persisted truth |

## Not renamable in v1

- Orphaned category names present only on `tech_stack` items (no matching `tech_categories` row), e.g. the "Uncategorized" fallback bucket.
- Items with `category = null` (never affected by any rename).
