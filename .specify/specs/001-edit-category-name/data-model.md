# Data Model: Edit Category Name

No schema changes are required for this feature. The rename operates on two existing tables; the logical relationship between them is what drives the implementation.

## Entities

### TechCategory (`public.tech_categories`)

| Field | Type | Role in this feature |
|-------|------|----------------------|
| `id` | uuid (PK) | Unchanged; used to target the category row for the rename update |
| `name` | text | The category label. THIS feature updates it. Validation: must be non-empty after trimming; must not duplicate another category's name (case-insensitive). |
| `sort_order` | int | Unchanged by rename (FR-006) |

### TechStackItem (`public.tech_stack`)

| Field | Type | Role in this feature |
|-------|------|----------------------|
| `id` | uuid (PK) | Unchanged |
| `name` | text | Unchanged |
| `category` | text | Free-text reference to a category name. On rename, every row where `category = <old name>` is updated to `<new name>` (FR-003). |
| `icon_url` | text | Unchanged |

## Relationships

- `tech_stack.category` → `tech_categories.name` — logical reference **by value** (not a FK). A category has 0..N items; an item belongs to exactly one category (or none when `category` is null).
- The public site derives category display order from `tech_categories.sort_order` and groups items under their `category` name. Consistency of the rename therefore requires updating both tables in the same user action.

## Validation Rules

- **FR-004**: New name must be non-empty after trimming leading/trailing whitespace.
- **FR-005**: No other category may share the new name; comparison is case-insensitive and excludes the category being renamed.
- **FR-003**: Rename cascades to all `tech_stack` rows referencing the old name.

## State Transitions

- Category name: `old` → `new`, persisted immediately on save. No draft/approval state. Cancel discards only the in-memory draft; no writes occur.
- On a failed save, no optimistic UI state is trusted: the page reloads both tables so the UI reflects persisted truth (FR-008 is only guaranteed on success).
