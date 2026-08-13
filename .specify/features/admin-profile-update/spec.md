# Specification: Admin Profile Update

## Description
This feature adds the ability for the admin to dynamically update their profile photo (avatar), profile description (hero subtitle), and location from the admin dashboard. This replaces the hardcoded values currently residing in the frontend `Home.tsx`.

## User Stories

### US1: Dynamic Profile Info
**As an admin**, I want to be able to upload a new profile photo and edit my location and short description in the Admin About page, **so that** my portfolio's hero section always reflects my current status without requiring a code deployment.

**Acceptance Criteria:**
- The `AdminAbout` page includes a file input (using the existing `ImageUploader` component) to upload a new avatar.
- The `AdminAbout` page includes text inputs for `location` and `short_description`.
- Saving the `AdminAbout` page updates the `about` table in Supabase.
- The `Home` page fetches `avatar_url`, `location`, and `short_description` from the `about` table.
- If these fields are null/missing, the `Home` page falls back to the current hardcoded defaults to ensure no broken UI.