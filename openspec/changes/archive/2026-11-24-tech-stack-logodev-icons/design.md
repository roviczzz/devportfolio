# Design

## Context

`public.tech_stack` already contains an `icon_url` text column, and `src/pages/admin/AdminTechStack.tsx` includes a manual `ImageUploader` for icons. However, all 33 existing database rows currently have `icon_url` set to `null` or `""`, and `src/pages/Home.tsx` ignores `icon_url` when rendering `.tech-item` badges. Furthermore, Supabase Row-Level Security (RLS) restricts writes to `public.tech_stack` and uploads to the `portfolio-assets` bucket to authenticated users (`auth.role() = 'authenticated'`). See `proposal.md` for full motivation.

## Goals / Non-Goals

**Goals:**
- Render tech stack items with `icon_url` as square, glassmorphic logo-only tiles on `Home.tsx` while preserving existing hover dynamics and glassmorphic styling.
- Provide automatic fallback to the existing text pill when `icon_url` is absent or fails to load.
- Enable one-click batch and per-item Logo.dev ingestion inside `AdminTechStack.tsx` using the authenticated admin session and `VITE_LOGODEV_KEY`.

**Non-Goals:**
- Calling `img.logo.dev` at runtime from the public landing page (`Home.tsx`). All public visitor traffic must load icons from Supabase Storage via `getOptimizedUrl()` or render text pills.
- Altering the `public.tech_stack` database table schema (no new columns or migrations needed).

## Decisions

1. **Admin-Driven Ingestion into Supabase Storage (`portfolio-assets/tech-stack/`) vs. Client-Side Logo.dev CDN**
   - **Decision**: Fetch logos from `https://img.logo.dev/{domain}` inside `AdminTechStack.tsx`, upload the WebP blobs to Supabase Storage (`portfolio-assets/tech-stack/{slug}_{timestamp}.webp`), and save the resulting public URL in `tech_stack.icon_url`.
   - **Rationale**:
     - `img.logo.dev` sets `Access-Control-Allow-Origin: *`, so browser `fetch()` from the admin panel works directly without a backend proxy.
     - The Admin dashboard already holds an authenticated Supabase session required by RLS policies on `storage.objects` and `public.tech_stack`.
     - Visitors on `Home.tsx` never hit third-party Logo.dev endpoints, preventing API key exposure, rate-limit exhaustion, or third-party latency.
   - **Alternatives considered**:
     - *Direct CDN URLs on `Home.tsx`*: Rejected because it exposes the publishable token on every page view, adds external DNS/TLS overhead, and cannot cleanly handle custom/unindexed tools without extra runtime checks.
     - *Standalone CLI ingestion script*: Rejected as primary mechanism because `.env` only contains `VITE_SUPABASE_PUBLISHABLE_KEY` (anonymous role), which RLS blocks from writing to `tech_stack` or `portfolio-assets` without interactive admin authentication.

2. **Curated Tech-to-Domain Mapping with `fallback=404`**
   - **Decision**: Create `src/utils/logodev.ts` with a normalized name-to-domain dictionary covering common technologies and the 33 existing database entries (e.g., `javascript` -> `javascript.com`, `typescript` -> `typescriptlang.org`, `react` -> `react.dev`, `tailwind css` -> `tailwindcss.com`, `node.js` -> `nodejs.org`, `postgressql` / `postgresql` -> `postgresql.org`, `supabase` -> `supabase.com`, `claude code` -> `anthropic.com`, `github copilot` -> `github.com`, `vs code` -> `code.visualstudio.com`, `jetbrains ide` -> `jetbrains.com`, `macos` -> `apple.com`, `windows` -> `microsoft.com`, etc.), plus support for passing an explicit domain override in the admin form. Request URLs use `format=webp&size=128&fallback=404`.
   - **Rationale**: Using `fallback=404` forces Logo.dev to return HTTP 404 when a domain has no indexed logo rather than returning a generic single-letter monogram image. When `resolveTechDomain()` returns `null` or Logo.dev returns `404`, the item's `icon_url` stays `null` and renders as a clean text pill on the landing page.

3. **Logo-Only Tile Component & Runtime Error Fallback**
   - **Decision**: Extract or render a `<TechItemBadge item={item} />` element in `Home.tsx` with local `imgError` state. When `item.icon_url && !imgError`, render `<span className="tech-item tech-item-logo" title={item.name} aria-label={item.name}><img src={getOptimizedUrl(item.icon_url, 64, 64)} alt={item.name} loading="lazy" decoding="async" onError={() => setImgError(true)} /></span>`. Otherwise render `<span className="tech-item">{item.name}</span>`.
   - **Rationale**: Guarantees zero broken image icons even if a storage object is later deleted or unreachable, seamlessly degrading to the existing text pill.

4. **Square Glassmorphic Tile Styling (`.tech-item-logo`)**
   - **Decision**: Style `.tech-item.tech-item-logo` in `src/styles/App.css` as an inline-flex centered square (`width: 36px; height: 36px; padding: 6px; border-radius: 8px;`) inheriting the `.tech-item` 15% glassmorphic background, backdrop blur, border, and `:hover` transition (`translateY(-1px)`). The inner `<img>` uses `width: 100%; height: 100%; object-fit: contain; border-radius: 4px;`.
   - **Rationale**: Keeps visual height aligned with text pills (`~32-36px`) so mixed categories containing both logo tiles and fallback text pills align cleanly on the same flex row.

## Risks / Trade-offs

- **[Risk] Missing or inaccurate domain mapping for niche/new tools** → **Mitigation**: `AdminTechStack.tsx` provides an optional domain input alongside "Fetch from Logo.dev" and retains the manual `ImageUploader` cropper so admins can override any icon.
- **[Risk] Missing `VITE_LOGODEV_KEY` in environment** → **Mitigation**: Validate presence of `import.meta.env.VITE_LOGODEV_KEY` before attempting fetch and display a descriptive error toast via `useToast()` if unset.
