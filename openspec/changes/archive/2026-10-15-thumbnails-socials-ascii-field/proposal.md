# Proposal

## Why

The landing page's Projects section shows text-only cards even though every project already carries images, and the Social Links section is hardcoded in `Home.tsx`, so link changes require a code edit and redeploy. Separately, the owner wants the site to carry a distinctive animated ASCII background (the Asciify "Field" pattern spelling the owner's name) rendered with a background color of `#e8e8e3` and black ASCII glyphs at 30% opacity, keeping page text in its standard black typography.

## What Changes

- Project entries on the landing page display their main project image (`images[0]`) as a thumbnail to the left of the title, role, and description; entries without an image keep the current text-only layout.
- Social links become data: a new `social_links` table (public read, authenticated write) with a full CRUD admin page at `/admin/social-links` (add, edit, remove, reorder; name, URL, subtitle, icon picked from the existing `public/socials/*.svg` set). The landing page renders links from this table instead of the hardcoded markup.
- The landing page mounts an ASCII glyph field behind all content, built with `asciify-engine/field` (`mountGlyphField`) using the owner-selected Field configuration (scene `flow`, charset ` .,:-+ROVICRODRIGUEZ`, ink `#171717` on ground `#e8e8e3`, cellSize 13, cellAspect 0.8, shade 1, vignette 0.35, hover `fluid`) displayed at 30% opacity. Page text remains in standard black/dark typography across both field-active and fallback states; when WebGL2 is unavailable or the field fails to load, the current light theme remains unchanged. The canvas cleans up on unmount, pauses offscreen/when hidden (engine default), and renders still under reduced motion (engine default).
- Font for the glyph atlas adapts from the reference `Inter` to `Geist`, as required by the existing `typography` specification (Inter is neither loaded nor allowed).

## Capabilities

### New Capabilities

- `social-links`: Social links are stored as data, managed through the admin dashboard, and rendered dynamically on the public landing page.
- `ascii-background`: The landing page renders an animated ASCII glyph field with a background of `#e8e8e3` and black ASCII glyphs at 30% opacity, hardware fallback, reduced-motion stillness, and lifecycle cleanup, preserving standard black text styling.

### Modified Capabilities

- `landing-page-layout`: Project entries gain a new requirement — when a project has a main image, it is displayed as a thumbnail to the left of the entry's text, without altering entry spacing rules.

## Impact

- **Code**: `src/pages/Home.tsx` (thumbnail render, social-link fetch/render, field mount with `#e8e8e3` background and black ink), new `src/pages/admin/AdminSocialLinks.tsx`, `src/routes.tsx`, `src/pages/admin/DashboardLayout.tsx` (nav row), `src/utils/types.ts` (SocialLink), `src/styles/App.css` / `index.css` (thumbnail layout, text preserved as black without inverse styling, `.ascii-field` opacity 0.3, `body.field-active` background `#e8e8e3`).
- **Dependencies**: new runtime dep `asciify-engine` (npm latest 4.11.1, `/field` entry; no other new packages).
- **Database**: new `social_links` table + RLS policies applied to the live Supabase project (`supabase/admin_schema.sql` is stale and is not a reliable migration source; note discrepancy in tasks).
- **Behavioral risk**: at 30% opacity over the `#e8e8e3` ground, the ASCII glyphs provide subtle ambient texture while keeping foreground black text high-contrast and legible; fallback path must be byte-for-byte the current light theme. Existing `landing-page-layout` spacing scenarios and `typography` requirements must continue to pass.
