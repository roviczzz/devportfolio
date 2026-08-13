# Data Model: Image Crop / Photo Display Fix

No new entities, fields, or relationships are introduced in this feature. 

The existing `about` table and `portfolio-assets` Supabase storage bucket are maintained as-is.

### Modified Behaviors
- **Component Replacement**: Replacing `react-easy-crop` with `react-avatar-editor` to handle strict 1:1 editing with only zooming and rotating capabilities.
- **Styling**: `object-position: center 15%` is removed from `.hero-profile-pic` to reflect the 1:1 image crop reliably.
- **Image Optimization**: The requested resolution in `Home.tsx` for the avatar can optionally be adjusted for better matching with the 139px size component.