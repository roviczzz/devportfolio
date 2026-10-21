# Design

## Context

See `proposal.md` for background and problem statement. In `src/pages/admin/AdminProjects.tsx`, projects contain an array of `images: string[]`, where the first item (`images[0]`) serves as the cover banner for the project card. The current admin form separates image upload, a standalone "Cover Thumbnail Display" box, and a "Real-Time Card Preview".

On the public landing page (`src/pages/Home.tsx`), `.project-thumb` renders with `width: 100%; height: 140px; object-fit: cover;`, which centers the image (`50% 50%`) without respecting focal areas (e.g. headers, logos, screenshots).

## Goals / Non-Goals

**Goals:**
- Eliminate the redundant "Cover Thumbnail Display" container and consolidate cover selection into the Real-Time Card Preview.
- Provide an interactive, draggable adjustment modal (matching the ~380x140 / ~2.7:1 card banner aspect ratio) to fine-tune `object-position` with real-time feedback before applying.
- Support quick alignment presets (`Top: 50% 0%`, `Center: 50% 50%`, `Bottom: 50% 100%`).
- Persist `cover_position: { x: number; y: number }` on the `Project` model and Supabase table.
- Respect `cover_position` in both the admin live card preview and public landing page cards in `Home.tsx`.

**Non-Goals:**
- Destructive canvas cropping or overwriting uploaded files: the original image URLs in storage remain pristine.
- Repositioning secondary modal gallery images: adjustment specifically targets the card cover banner.

## Decisions

### 1. CSS `object-position` over Canvas Image Reslicing
- **Decision**: Store focal coordinates `{ x: number, y: number }` (percentages 0-100) and render via CSS `style={{ objectPosition: \`${pos.x}% ${pos.y}%\` }}`.
- **Rationale**: Non-destructive, works with any viewport width (cards are responsive in mobile and two-column desktop layouts), and pairs seamlessly with `getOptimizedUrl()`.
- **Alternatives Considered**: Rasterizing a new cropped WebP file via canvas. Rejected because it duplicates storage assets and prevents future readjustment.

### 2. Dedicated Banner Position Modal (Approach A)
- **Decision**: Use a focused modal dialog with an aspect-ratio-matched viewport (~380x140) rather than in-place banner dragging.
- **Rationale**: The modal isolates pointer capture, prevents page scrolling while dragging on touch/trackpads, and provides clear [Cancel] and [Apply] buttons to guarantee the "preview before applying" workflow.
- **Alternatives Considered**: In-place banner dragging directly within the card preview. Rejected because of layout shifts, accidental drags while scrolling, and messy multi-step state management.

### 3. Integrated Cover Selector Strip in Card Preview
- **Decision**: Place a compact horizontal thumbnail strip directly beneath or inside the card preview banner when `images.length > 1`.
- **Rationale**: Keeps cover management proximate to the real-time card representation. Clicking a thumbnail moves that image to index `0`, updating both the banner and the active cover indicator immediately.
- **Alternatives Considered**: Retaining the standalone "Cover Thumbnail Display" box. Rejected because it wastes vertical form space and repeats thumbnails already visible in `MultiImageUploader`.

### 4. Schema & Data Model Representation
- **Decision**: Add optional `cover_position?: { x: number; y: number }` to `Project` in `src/utils/types.ts`.
- **Rationale**: Structured JSON matches the existing pattern in `PhotoCarousel` widgets and accommodates future extensions (e.g. zoom factor) without string parsing.

## Risks / Trade-offs

- **[Risk] Existing projects lack `cover_position`**
  → **Mitigation**: Default to `{ x: 50, y: 50 }` when `cover_position` is undefined, perfectly preserving existing `object-fit: cover` rendering.
- **[Risk] Supabase column missing before migration is executed**
  → **Mitigation**: Provide a SQL migration (`supabase/migrations/20261021_projects_cover_position.sql`) adding `ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS cover_position jsonb DEFAULT '{"x": 50, "y": 50}'::jsonb;`. When saving in frontend, ensure payload gracefully saves when column exists, or fallback gracefully.
