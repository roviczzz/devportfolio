# tech-stack-logos Specification

## Purpose

Defines how tech stack items are rendered on the public landing page as glassmorphic logo-only tiles with accessible tooltips and automatic text-pill fallback, as well as how brand logos are fetched from Logo.dev and persisted into Supabase Storage via the Admin dashboard.

## Requirements

### Requirement: Tech stack items with icons render as logo-only glassmorphic tiles
When a tech stack item has a non-empty `icon_url`, the public landing page SHALL render it as a square glassmorphic tile containing only the brand logo image without visible text inline, while exposing the technology name via `alt` text and a `title` tooltip on hover.

#### Scenario: Rendering a tech stack item with a persisted icon URL
- **WHEN** a tech stack item in a category has a valid `icon_url`
- **THEN** the public Tech Stack section renders a square `.tech-item.tech-item-logo` glassmorphic tile containing an `<img>` whose `src` is passed through `getOptimizedUrl()`
- **AND** the tile sets `title` and image `alt` to the item's `name` so hovering displays the technology name

### Requirement: Tech stack items without icons or with broken images fall back to text pills
When a tech stack item has no `icon_url` (null or empty string) or its logo image fails to load at runtime, the public landing page SHALL render the item as the standard glassmorphic text pill displaying the item's `name`.

#### Scenario: Rendering an unindexed or custom tech stack item without an icon
- **WHEN** a tech stack item has `icon_url` set to `null` or `""`
- **THEN** the public Tech Stack section renders `<span class="tech-item">{item.name}</span>` displaying the text label

#### Scenario: Logo image fails to load at runtime
- **WHEN** a tech stack item has an `icon_url` that triggers an image load error (`onError`)
- **THEN** the item falls back to rendering the `<span class="tech-item">{item.name}</span>` text pill instead of a broken image icon

### Requirement: Admin can batch-sync and fetch brand logos from Logo.dev into Supabase Storage
The Admin Tech Stack page SHALL allow authenticated administrators to resolve technology names to domains, fetch WebP brand logos from Logo.dev using the configured publishable key (`VITE_LOGODEV_KEY`) with `fallback=404`, upload the resulting image blobs to the `portfolio-assets` bucket under `tech-stack/`, and persist the public storage URLs to `public.tech_stack.icon_url`.

#### Scenario: Batch syncing missing logos from Logo.dev
- **WHEN** an authenticated admin clicks "Sync Logos" on the Admin Tech Stack page with `VITE_LOGODEV_KEY` configured
- **THEN** for each tech stack item lacking an `icon_url` that maps to a known domain, the system fetches `https://img.logo.dev/{domain}?token={key}&format=webp&size=128&fallback=404`
- **AND** for each `200 OK` image response, uploads the WebP blob to `portfolio-assets/tech-stack/` and updates the item's `icon_url` in `public.tech_stack`
- **AND** for any item with no domain mapping or a `404` response from Logo.dev, leaves `icon_url` unchanged so the item continues rendering as a text pill

#### Scenario: Fetching a single item logo in the admin form
- **WHEN** an authenticated admin clicks "Fetch from Logo.dev" while creating or editing a tech stack item
- **THEN** the system resolves the entered technology name (or custom domain) via Logo.dev, uploads the fetched WebP image to `portfolio-assets/tech-stack/`, and populates the form's `icon_url` field
