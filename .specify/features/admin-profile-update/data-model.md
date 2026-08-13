# Data Model: Admin Profile Update

## Schema Migration
A database migration will be applied to the Supabase project using the MCP tool.

```sql
-- Migration: add_profile_fields_to_about
ALTER TABLE public.about 
ADD COLUMN IF NOT EXISTS avatar_url text,
ADD COLUMN IF NOT EXISTS location text,
ADD COLUMN IF NOT EXISTS short_description text;
```

## Type Updates (`src/utils/types.ts`)
The `About` interface will be updated to reflect the new columns:
```typescript
export interface About {
  id: string;
  content: string;
  avatar_url?: string | null;
  location?: string | null;
  short_description?: string | null;
  updated_at: string;
}
```