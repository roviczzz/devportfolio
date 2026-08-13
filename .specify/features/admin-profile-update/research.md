# Research: Admin Profile Update

## Decision 1: Database Storage Strategy
**Decision:** Extend the existing `public.about` table rather than creating a new `public.profile` table.
**Rationale:** The `about` table is already implemented as a singleton (fetching `.limit(1)`) that holds the core profile content (`content` column). Storing the avatar, location, and short description alongside it keeps profile-related data cohesive and avoids a separate Supabase fetch in the `Home.tsx` component.
**Alternatives considered:** Creating a `profile` table or a `hero_settings` table, but that would fragment the user's identity data and add unnecessary relational complexity.

## Decision 2: Image Upload
**Decision:** Reuse the existing `src/components/admin/ImageUploader.tsx`.
**Rationale:** It already handles Supabase Storage bucket uploads and returns a public URL. We will pass a `folder="profile"` prop to keep assets organized.