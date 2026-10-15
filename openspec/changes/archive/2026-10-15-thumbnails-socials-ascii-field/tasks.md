# Tasks

## 1. Social links data layer

- [x] 1.1 Author the `social_links` migration (table with `id`, `name`, `url`, `subtitle`, `icon`, `sort_order`, `created_at`; public `SELECT` + authenticated `ALL` RLS policies; seed rows matching the current Email/Github/Linkedin entries) and verify it applies cleanly on the live Supabase project
- [x] 1.2 Append the `social_links` table and policies to `supabase/admin_schema.sql` and verify the file now matches the applied migration
- [x] 1.3 Add a `SocialLink` interface to `src/utils/types.ts` and verify `npm run build` passes

## 2. Admin social links management

- [x] 2.1 Create `src/pages/admin/AdminSocialLinks.tsx` with list + create/edit/delete/reorder using the `AdminExperiences` CRUD pattern, icon `<select>` populated from the `public/socials/*.svg` set, and `useToast` notifications; verify the page loads under `/admin/social-links` behind `ProtectedRoute` and saves/reads rows against the live table
- [x] 2.2 Register the route in `src/routes.tsx` and the nav entry in `src/pages/admin/DashboardLayout.tsx`; verify navigation to the page works and `npm run lint` passes

## 3. Public social links rendering

- [x] 3.1 Replace the hardcoded Social Links block in `src/pages/Home.tsx` with a fetch from `social_links` (added to the existing `Promise.all`, ordered by `sort_order`) rendering name, optional subtitle, and icon via `/socials/<icon>.svg`, with mailto links plain and web links `target="_blank" rel="noreferrer"`; verify the section renders seeded rows identically to the previous hardcoded output, renders no entries when the table is empty, and `npm run build` passes

## 4. Project thumbnails

- [x] 4.1 Render `getOptimizedUrl(project.images[0], …)` as a left-side thumbnail inside each clickable project card in `Home.tsx`, falling back to the current text-only card when `images` is empty, with matching CSS (row layout, rounded square, existing `--bg-color`-compatible surface); verify projects with images show the thumbnail left of title/role/description and image-less projects render unchanged
- [x] 4.2 Verify the `landing-page-layout` scenarios still hold: 12px vertical gap between project entries at ≤706px, unchanged spacing above 706px, and other sections unaffected (manual viewport check at 375px, 706px, and desktop)

## 5. ASCII field background

- [x] 5.1 `npm install asciify-engine` and verify `import { mountGlyphField, isGlyphFieldSupported } from 'asciify-engine/field'` type-checks in a scratch `tsc`/build run
- [x] 5.2 Update field mount options in `Home.tsx` to background `#e8e8e3` and black ink `#171717` (exact design options: `scene: 'flow'`, `charset: " .,:-+ROVICRODRIGUEZ"`, `font: 'Geist, Arial, sans-serif'`, `cellSize: 13`, `cellAspect: 0.8`, `color: 'ink'`, `ink: '#171717'`, `shade: 1`, `vignette: 0.35`, `hover: 'fluid'`, `fluid: { radius: 0.09, refraction: 0.04, glow: 0.7 }`, `background: '#e8e8e3'`, `speed: 1`, descriptive `label`); set `.ascii-field` opacity to 0.3 (30%) in `App.css`; verify the field renders behind all content, cursor wake works, and `npm run build` passes
- [x] 5.3 Ensure field lifecycle and body class in `Home.tsx` / `App.css` align with background `#e8e8e3`: `body.field-active` sets `background-color: #e8e8e3`, clean up on unmount; verify navigating away leaves no listeners/animation/console errors
- [x] 5.4 Verify landing selectors (titles, subtitles, descs, meta, chips, buttons, footer) render legibly in black text over the `#e8e8e3` background with 30% opacity ASCII field
- [x] 5.5 Verify fallback and accessibility: browser without WebGL2 shows unchanged light theme (`#e8e8e3` background) with no errors; `prefers-reduced-motion` shows a still field; hidden tab stops rendering; typography checks pass with black text

## 6. Integration verification

- [x] 6.1 Run `npm run lint && npm test && npm run build` and verify all three pass
- [x] 6.2 Desktop + mobile sweep of the three features together (thumbnail layout, dynamic socials, `#e8e8e3` background with 30% opacity black ASCII glyphs and black text) at 375px, 706px, and desktop widths, verifying no regressions to existing sections

## Workflow follow-up

- Archive the change after the project's review requirements are satisfied.
- Verify the archived result.
