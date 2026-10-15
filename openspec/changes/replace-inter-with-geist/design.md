# Design

## Context

Typography is driven by CSS custom properties plus two font loaders: see proposal.md — Why. The relevant current state:

```
index.html:10     <link> Google Fonts — Inter 300..800, Rubik, DM Serif, JetBrains Mono
admin.css:1       @import Google Fonts — Inter 400..700, Rubik 300..700   (duplicate)
index.css:6       --font-heading : 'Inter', <system sans fallbacks>       -> h1-h6
index.css:7       --font-body    : 'Rubik', sans-serif                    -> body copy
admin.css:17      --admin-font   : 'Inter', <system sans fallbacks>       -> admin UI
ToastContext.tsx:77  inline fontFamily: "'Inter', -apple-system, sans-serif"
App.css:23        body { font-family: 'SF Pro Text', ... }                -> overrides --font-body
App.css:1172      .wc-typing-start-text { font-family: 'SF Pro Text', ... }
```

`--font-body` (Rubik) is defined in `index.css`, but the `body` rule in `App.css` (imported through `App.tsx`, which loads after `index.css`) overrides it with `'SF Pro Text'`, so body copy never actually renders in Rubik. `--font-tech` (SF Pro Display) and the mono slots (JetBrains Mono) do not reference Inter and are otherwise out of scope.

## Goals / Non-Goals

**Goals:**
- Public headings, body copy, and the entire admin UI render in Geist.
- A single font-loading path, with no family fetched twice.
- No change to the technical/display or monospace typefaces.

**Non-Goals:**
- Self-hosting Geist or adding a font build step.
- Swapping the monospace typeface to Geist Mono.
- Any redesign beyond the typeface family.

## Decisions

**1. Load Geist from the existing Google Fonts CDN.**
Keeps the delivery mechanism already in use and requires no build or dependency changes. Alternative considered: self-hosting via `@fontsource` or bundled woff2 — better control over caching and privacy, but adds a dependency and build step that this change does not need.

**2. Consolidate to one loader and delete the `admin.css` `@import`.**
The `@import` re-requests Inter and Rubik that `index.html:10` already loads. Since `admin.css` is imported globally in `main.tsx`, the global link covers every route, so the `@import` is pure duplication. Alternative: keep the `@import` and swap its family name — retains a redundant Rubik request for no benefit.

**3. Replace the family name only; keep the existing fallback chains.**
Change `'Inter'` -> `'Geist'` in `--font-heading`, `--admin-font`, and the ToastContext inline string, leaving each `-apple-system`/system fallback list intact so text still renders if the CDN is unreachable. Alternative: introduce a shared `--font-heading` variable in `admin.css` too — unnecessary coupling for a one-time swap.

**4. Keep the existing weight set.** Public requests 300–800 and admin 400–700; Geist provides all of these, so no weight remapping or visual weight gaps.

**5. Consolidate body copy on Geist and remove Rubik entirely.**
`App.css`'s `body` rule overrides `index.css`'s `--font-body`, so body copy never rendered in Rubik as intended. Rather than keep Rubik just for body copy, point `--font-body` and the `App.css` rules at Geist and drop Rubik from the Google Fonts `<link>` and every declaration. This gives one sans family across headings, body, and admin. Alternative: keep Rubik for body copy — rejected because the design consolidates on Geist, and keeping Rubik would load a family for a single role.

## Risks / Trade-offs

- **Google Fonts unreachable / offline** -> the unchanged system fallback chain renders a close sans-serif; degradation is graceful.
- **Different font metrics shift heading line breaks** -> verify the landing page and admin at common widths after the swap; the `landing-page-layout` spec only constrains explicit spacing values and is unaffected.
- **Removing the `@import` relies on `admin.css` always being paired with the global link** -> `main.tsx` imports both `index.css` and `admin.css`, so they ship together; low risk.
- **Geist for body copy changes body-text line lengths and texture** -> this is the intended typography, but verify the landing page reads well at common widths; rollback is reverting the commit.

## Migration Plan

Static front-end change; ships with the normal Netlify deploy. Rollback is reverting the commit — no data or schema migration.
