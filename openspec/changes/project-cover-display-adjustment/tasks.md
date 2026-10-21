# Tasks

## 1. Data Model & Migration

- [x] 1.1 Update `Project` interface in `src/utils/types.ts` to include optional `cover_position?: { x: number; y: number }` and verify TypeScript compiles cleanly with `npm run build`
- [x] 1.2 Create SQL migration script `supabase/migrations/20261021_projects_cover_position.sql` defining `ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS cover_position jsonb DEFAULT '{"x": 50, "y": 50}'::jsonb;`

## 2. Banner Display Adjustment Modal

- [x] 2.1 Implement or adapt the banner position modal (e.g. `src/components/admin/BannerPositionModal.tsx` or parameterized `PhotoPositionModal.tsx`) with an aspect ratio matching the card cover banner (~380x140 / ~2.7:1), pointer drag interaction with pointer capture, X/Y coordinate clamping, alignment presets (Top, Center, Bottom), and Cancel / Apply callbacks
- [x] 2.2 Verify modal clamping and interaction logic via unit test or validation check

## 3. Admin Projects UI Consolidation

- [x] 3.1 Remove the standalone "Cover Thumbnail Display" container from `src/pages/admin/AdminProjects.tsx`
- [x] 3.2 Integrate an inline cover switcher thumbnail strip into the Real-Time Card Preview when `images.length > 1`, allowing clicking any thumbnail to set it as the cover (`images[0]`)
- [x] 3.3 Add an "Adjust Display" button to the Real-Time Card Preview banner that opens the adjustment modal with the active cover image
- [x] 3.4 Wire `cover_position` state in `AdminProjects.tsx`: maintain current and draft positions, apply changes only when confirmed in modal, and include `cover_position` in `handleSave`, `handleEdit`, and `resetForm`

## 4. Public Landing Page & Final Verification

- [x] 4.1 Update `.project-thumb` rendering in `src/pages/Home.tsx` to apply `project.cover_position` as `style={{ objectPosition: \`${project.cover_position?.x ?? 50}% ${project.cover_position?.y ?? 50}%\` }}`
- [x] 4.2 Run end-to-end checks (`npm run lint`, `npm test`, and `npm run build`) to ensure all route integrity, types, and build scripts pass without regressions
