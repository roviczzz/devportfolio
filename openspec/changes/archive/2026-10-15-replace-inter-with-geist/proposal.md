# Proposal

## Why

The public landing page headings and the entire admin dashboard currently render in Inter, a generic default UI sans-serif, while the design direction calls for Geist for a more distinctive, cohesive identity. Inter is also loaded twice — once globally via `index.html` and again via an `@import` at the top of `admin.css` — so the current setup pays a redundant network cost. Separately, body copy was supposed to be Rubik but was overridden to SF Pro Text by `App.css`; the design now consolidates on Geist, so Rubik is dropped entirely rather than kept for body copy.

## What Changes

- Switch the public heading font family (`--font-heading`) from Inter to Geist.
- Switch the admin UI font family (`--admin-font`) from Inter to Geist.
- Switch the admin toast's inline font family from Inter to Geist.
- Switch the body copy font (`--font-body`) from Rubik to Geist, and replace the `SF Pro Text` body typeface in `src/styles/App.css` with Geist.
- Load Geist (weights 300–800) in the global Google Fonts `<link>` in `index.html`, replacing the Inter and Rubik family requests.
- Remove all Rubik declarations (Google Fonts link, `--font-body`, `App.css`).
- Remove the redundant `@import` at the top of `src/styles/admin.css` that re-requests Inter and Rubik already covered by the global link.
- Leave unchanged: technical/display font (`--font-tech`, SF Pro Display) and monospace slots (JetBrains Mono).

## Capabilities

### New Capabilities
- `typography`: Which typeface families the public site and admin UI apply to headings, body copy, technical labels, and monospace text, and how those fonts are loaded.

### Modified Capabilities
<!-- None. landing-page-layout governs spacing, not typeface selection; no requirement there changes. -->

## Impact

- `index.html` — Google Fonts `<link>` (Geist in, Inter and Rubik out)
- `src/styles/index.css` — `--font-heading` and `--font-body` values
- `src/styles/admin.css` — `--admin-font` value and removal of the `@import` line
- `src/styles/App.css` — `body` and `.wc-typing-start-text` typeface → Geist
- `src/components/admin/ToastContext.tsx` — inline `fontFamily` string
- No new dependencies: Geist is served by the same Google Fonts CDN already in use.
