# Quickstart Validation: Admin Profile Update

## Prerequisites
- Supabase database migration `add_profile_fields_to_about` must be applied.
- Run `npm run dev`.

## Validation Scenarios

### Scenario 1: Update Profile Details
1. Log in to the admin dashboard and navigate to the **About** section (`/admin/about`).
2. Upload a new image using the avatar uploader.
3. Enter "Tokyo, Japan" for the location and "Full Stack Engineer" for the short description.
4. Click **Save**.
5. **Expected Outcome:** A success toast appears, and the values persist on page refresh.

### Scenario 2: View on Home Page
1. Navigate to the root URL (`/`).
2. **Expected Outcome:** The hero section displays the newly uploaded photo, "Tokyo, Japan" next to the MapPin, and "Full Stack Engineer" as the subtitle.

### Scenario 3: Fallback Verification
1. Clear the values in the admin dashboard (or set them to null in Supabase).
2. Navigate to the root URL (`/`).
3. **Expected Outcome:** The site gracefully falls back to the default image (`photo-1.webp`), "Cavite, Philippines", and "Software Developer, DevOps & AI".