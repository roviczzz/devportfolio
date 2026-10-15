# Design

## Context

- `Home.tsx` fetches all landing data in one `Promise.all` and renders hardcoded social links (`Home.tsx:429-460`); project cards (`Home.tsx:282-291`) are text-only even though `Project.images[0]` is already the project's main image (per `ProjectModal.tsx:36`) and is uploaded in `AdminProjects.tsx` via `MultiImageUploader`.
- Theme tokens live in `index.css:1-9` (`--bg-color #e8e8e3`, `--text-color #171717`, plus inverse tokens `--bg-dark`/`--text-light`), but many landing-page colors are hardcoded (`App.css`: `.item-title #000`, `.item-subtitle rgba(60,60,67,.8)`, `.item-desc #646468`, `.tech-item` translucent chips, footer border, etc.).
- `.landing-page` is an `a.div` carrying a spring `transform` during the intro (`Home.tsx:90-94`) — a `position: fixed` element inside a transformed ancestor behaves as absolutely positioned, so canvas placement must account for this.
- `typography` spec forbids Inter/Rubik; only Geist, DM Serif Display and JetBrains Mono are loaded (`index.html:10`). The Asciify reference snippet's `font: 'Inter, …'` is invalid here.
- Verified against npm: `asciify-engine@4.11.1` (latest) exposes `./field` with types; `mountGlyphField` supports `background: <hex>` for opacity, `respectReducedMotion` defaults true, and the engine pauses hidden-tab/off-screen fields itself.
- `supabase/admin_schema.sql` is stale (missing `projects`, `tech_categories`, `sort_order` columns) — it cannot be trusted as the migration source; the live database is authoritative.

## Goals / Non-Goals

**Goals:**
- Thumbnails from `images[0]` with a graceful text-only fallback.
- Fully data-driven social links with admin CRUD, seeded to match today's three links.
- The exact owner-selected Field configuration rendered with a `#e8e8e3` background and black ASCII glyphs at 30% opacity, keeping page text in standard black typography, gated so the light theme is the fallback of record.
- Clean lifecycle: teardown on unmount, no removed-font requests, reduced-motion still.

**Non-Goals:**
- Dark mode for the admin dashboard or modal/palette surfaces (they carry their own opaque backgrounds and stay readable as-is).
- Inverting landing-page colors to a dark theme or maintaining `.field-active` light-text overrides (page text stays black over the `#e8e8e3` ground).
- Image cropping or a dedicated thumbnail field for projects.
- Refreshing unrelated stale parts of `admin_schema.sql`.

## Decisions

1. **Thumbnail = `images[0]` through `getOptimizedUrl()`** (owner decision). Reuses the exact image ProjectModal treats as main; zero schema change. A project with an empty `images` array renders the current text-only card (no placeholder, no reserved gap).

2. **Social links: dedicated `social_links` table + `/admin/social-links` page** (owner decision over jsonb-on-`about`). Mirrors the `AdminExperiences` CRUD pattern: columns `id uuid PK`, `name text not null`, `url text not null`, `subtitle text`, `icon text not null` (key into `public/socials/*.svg`), `sort_order int`, `created_at`; RLS with public `SELECT` and authenticated `ALL`, matching every existing table. Admin UI picks icons from the bundled SVG set (`email`, `github`, `linkedin`, …) — no arbitrary image upload. Home adds one ordered query to the existing `Promise.all`. Migration is authored fresh and applied to the live project (Supabase SQL editor); `admin_schema.sql` is updated to include the new table so the reference stops drifting further.

3. **Field via npm `mountGlyphField`, canvas outside the transformed wrapper.** Home renders a fragment: a sibling `<div class="ascii-field" aria-hidden>` (canvas inside, `position: fixed; inset: 0; z-index: 0; pointer-events: none`) followed by the existing `a.div.landing-page` (`position: relative; z-index: 1`, background transparent while active). Sibling placement sidesteps the transform trap and keeps true viewport-fixed behavior. Exact options: `scene: 'flow'`, `charset: " .,:-+ROVICRODRIGUEZ"`, `font: 'Geist, Arial, sans-serif'` (Inter substitute per typography spec), `cellSize: 13`, `cellAspect: 0.8`, `color: 'ink'`, `ink: '#171717'`, `shade: 1`, `vignette: 0.35`, `hover: 'fluid'`, `fluid: { radius: 0.09, refraction: 0.04, glow: 0.7 }`, `background: '#e8e8e3'`, `speed: 1`, `label` describing the artwork for `role="img"`. The container / canvas (`.ascii-field`) is styled with `opacity: 0.3` (30% opacity) so the field recedes subtly behind content. The website-configurator knobs (`renderStyle`, `algorithm: bayer4`, `ditherStrength: 0`, `look`, `characters`) have no field equivalents; `ditherStrength: 0` means no dithering is expected, so nothing is lost.

4. **Black text preservation over #e8e8e3 field.** The field mounts behind page content with ground `#e8e8e3`, black glyphs (`#171717`), and 30% opacity. Because the ground matches the theme's default `--bg-color` (`#e8e8e3`), landing page text retains standard black/dark typography. `body.field-active` sets `background-color: #e8e8e3;` to ensure seamless tone matching without inverse light-on-dark overrides. No-WebGL2, mount throw, or unmount-before-ready leaves the light theme unchanged. Cleanup calls `field.destroy()`; an unmount racing `field.ready` destroys immediately.

5. **Reduced motion and visibility rely on engine defaults** (`respectReducedMotion: true`; hidden-tab/off-screen pausing is built in) — no custom observers, no second animation loop.

## Risks / Trade-offs

- [Contrast of black text over black ASCII glyphs] → setting the field opacity to 30% against the `#e8e8e3` background ensures foreground text has excellent contrast and legibility while maintaining the subtle animated texture.
- [Mobile GPU cost of a full-viewport WebGL2 field] → engine self-downgrades (drops resolution, then ambient motion) below 24 fps; cellSize 13 with a generated scene is a light workload; no-WebGL2 devices get the light theme.
- [`field.ready` resolves after unmount] → destroy immediately in the catch/cleanup path; guard any state updates with a mounted flag.
- [DB drift: live schema unknown in places] → migration written fresh, applied manually, additive-only (`social_links` touches nothing else); rollback = drop table + revert code.
- [Icon set is closed] → adding a new network requires dropping an SVG into `public/socials/` first; acceptable for a personal portfolio, avoids an upload pipeline.
- [Word-charset letters have uneven visual densities] → accepted; the owner selected this exact charset, and `shade: 1` lets brightness carry the flow.

## Migration Plan

1. Apply `social_links` SQL (table + RLS + seed rows matching today's three links) to live Supabase; update `admin_schema.sql`.
2. Ship admin CRUD page + route/nav (reads table; harmless before public switch).
3. Switch Home's Social Links section to data-driven rendering; verify parity with previous hardcoded output.
4. Add thumbnails (render + CSS); verify spacing scenarios still hold at ≤706px and above.
5. Add `asciify-engine` dependency, mount field with `#e8e8e3` background, black ink, and 30% opacity, preserving standard black text; verify fallback, reduced motion, cleanup.
6. Rollback at any step = revert the deploy; the table is additive and unused by prior code.

## Open Questions

- Should the ⌘K command palette eventually adopt the inverse theme too? It currently renders its own white sheet and stays readable; deferring costs nothing and does not affect these specs.
