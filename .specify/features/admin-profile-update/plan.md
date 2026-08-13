# Implementation Plan: Admin Profile Update

## Summary
Add `avatar_url`, `location`, and `short_description` columns to the `about` table using Supabase. Update `AdminAbout.tsx` to include inputs for these fields (utilizing `ImageUploader`). Modify `Home.tsx` to consume these fields dynamically while retaining fallback values.

## Technical Context
- **Storage**: Supabase PostgreSQL (`public.about`), Supabase Storage (`portfolio-assets/profile`)
- **Primary Dependencies**: React, Supabase JS Client
- **Project Type**: React + Vite SPA

## Implementation Steps
1. **Migration:** Use the `supabase-devportfolio` MCP `apply_migration` tool to add the columns to the `about` table.
2. **Types:** Update `src/utils/types.ts` `About` interface.
3. **Admin UI:** Update `src/pages/admin/AdminAbout.tsx` to add `ImageUploader` and text inputs for the new fields.
4. **Public UI:** Update `src/pages/Home.tsx` to apply `aboutData?.avatar_url`, `aboutData?.location`, and `aboutData?.short_description` in the Hero section.