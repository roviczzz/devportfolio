# Proposal

## Why

The Tech Stack section on the public landing page currently renders every technology as a plain text pill (`<span className="tech-item">{item.name}</span>`), even though the `public.tech_stack` database schema and admin dashboard already support an `icon_url` field. Replacing text pills with recognizable brand logo tiles sourced via Logo.dev makes the tech stack visually scannable at a glance while keeping assets self-hosted in Supabase Storage for fast, reliable delivery.

## What Changes

- **Public Tech Stack Logo Tiles (`src/pages/Home.tsx`, `src/styles/App.css`)**:
  - Render each tech stack item that has a valid `icon_url` as a square glassmorphic logo-only tile containing an `<img>` processed through `getOptimizedUrl()`, with `alt={item.name}` and `title={item.name}` for accessibility and hover tooltips.
  - Fall back automatically to the existing `<span className="tech-item">{item.name}</span>` text pill when `icon_url` is absent or when an image fails to load (`onError`).
- **Logo.dev Ingestion & Domain Resolution (`src/utils/logodev.ts`, `src/pages/admin/AdminTechStack.tsx`)**:
  - Add a Logo.dev helper module with a curated technology-to-domain mapping (covering existing tech stack items such as React, TypeScript, Node.js, PostgreSQL, Supabase, Docker, AWS, Claude Code, VS Code, etc.) and URL builder targeting `https://img.logo.dev/{domain}?token={VITE_LOGODEV_KEY}&format=webp&size=128&fallback=404`.
  - Add a batch **"Sync Logos"** action and per-item **"Fetch from Logo.dev"** control in `AdminTechStack.tsx` that fetches WebP logo blobs using the authenticated admin session, uploads them to `portfolio-assets/tech-stack/`, and updates `tech_stack.icon_url`.
  - Unindexed or custom tools that return `404` (or lack a domain mapping) leave `icon_url` unset so they cleanly fall back to text pills unless a custom icon is uploaded.

## Capabilities

### New Capabilities
- `tech-stack-logos`: Rendering tech stack items as glassmorphic logo-only tiles with accessible tooltips and automatic text-pill fallback, backed by Logo.dev ingestion into Supabase Storage (`portfolio-assets`).

### Modified Capabilities
- `card-interactions`: Expand tech stack badge hover requirements so both logo-only tiles and fallback text pills share the certification hover dynamics (`translateY(-1px)`, elevation shadow, and background highlight without scale transform).

## Impact

- **Frontend Public Page**: `src/pages/Home.tsx`, `src/styles/App.css`
- **Admin Dashboard**: `src/pages/admin/AdminTechStack.tsx`
- **Utilities**: `src/utils/logodev.ts` (and unit tests in `src/utils/logodev.test.ts`)
- **Environment Configuration**: Uses `VITE_LOGODEV_KEY` (Logo.dev publishable key `pk_...`) in `.env` for admin logo ingestion
- **Supabase Storage & Database**: Stores fetched WebP logos under `portfolio-assets/tech-stack/` and populates `public.tech_stack.icon_url`
