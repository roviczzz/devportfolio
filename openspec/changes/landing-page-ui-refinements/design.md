# Design

## Context

See `proposal.md` for motivation.

The application uses plain CSS files located in `src/styles/` with root custom properties in `src/styles/index.css`. Typefaces are Geist (`var(--font-heading)`, `var(--font-body)`), SF Pro Display (`var(--font-tech)`), and JetBrains Mono. UI modals are rendered via portals (`ProjectModal.tsx`), and the command palette uses `react-cmdk` with overrides in `src/styles/App.css`.

## Goals / Non-Goals

**Goals:**
- Provide a subtle, frosted backdrop blur (`4px`) on `.modal-overlay` without degrading rendering performance.
- Harmonize the project modal's Back button typography and appearance with its sibling action buttons (`var(--font-body)` / Geist, 500 weight, `#333333`).
- Implement refined hover feedback on Social Links and Experience by eliminating scale transforms while maintaining background highlight, shadow, and full anchor opacity.
- Ensure the command palette UI strictly adheres to the Geist typeface and labels project items as 'View'.
- Transform project cards to feature a cover-style thumbnail spanning full width from the top to middle of the card, with labels stacked beneath.
- Align tech stack badges with certification button hover dynamics (`translateY(-1px)`, elevation shadow, background highlight) without scaling.
- Remove hover border outline darkening from certification buttons for a clean, consistent border appearance.

**Non-Goals:**
- Restructuring modal DOM or converting modals to third-party libraries.
- Modifying backend schemas or Supabase queries.
- Altering the two-column responsive grid layout of the projects section.

## Decisions

### 1. Modal Overlay Backdrop Filter
- **Decision**: Add `backdrop-filter: blur(4px)` and `-webkit-backdrop-filter: blur(4px)` to `.modal-overlay` in `src/styles/App.css`.
- **Rationale**: 4px matches `ConfirmModal`'s subtle frosted aesthetic, avoiding excessive blur that might obscure background context or create GPU overhead.
- **Alternatives considered**:
  - `blur(8px)`: Considered too heavy, distracts from modal content.
  - No blur / solid opacity: Kept background flat without visual hierarchy.

### 2. Modal Back Button Appearance Normalization
- **Decision**: Set `font-family: var(--font-body)`, `font-weight: 500`, and `color: inherit` across `.modal-menu-item`, removing the conflicting `#262126` text color and browser button default font on `.modal-menu-back`.
- **Rationale**: The Back `<button>` currently inherits `var(--font-tech)` ('SF Pro Display') from the global `button` selector in `index.css`, whereas Website and Source Code `<a>` tags inherit `Geist`. Explicitly declaring `var(--font-body)` in `.modal-menu-item` ensures all action items look identical in typeface and weight.
- **Alternatives considered**:
  - Convert Back to an anchor: Semantically incorrect because Back triggers an `onClose` callback, not navigation.

### 3. Social Links Hover Dynamics
- **Decision**:
  1. Add `.social-links-section a:hover { opacity: 1; }` to override the global `a:hover { opacity: 0.7; }` in `index.css`.
  2. Maintain `.list-item-row:hover` background (`rgba(120, 120, 128, 0.22)`) and shadow, but remove `transform: scale(1.02)`.
  3. Style text and icon on hover without scaling:
     - `.social-links-section .list-item-row:hover .item-image`: Maintain scale (`transform: none`).
     - `.social-links-section .list-item-row:hover .item-title`: full black `#000000` with crisp contrast.
     - `.social-links-section .list-item-row:hover .item-subtitle`: color shifts to `rgba(60, 60, 67, 1)`.
- **Rationale**: Eliminates the washing-out effect of the global anchor selector and avoids disruptive scale transforms while retaining tactile feedback.

### 4. Command Palette Typography and Action Labeling
- **Decision**:
  1. In `src/styles/App.css`, apply `font-family: var(--font-body) !important;` to `.command-palette` and child elements (`input`, `button`, `span`, `div`).
  2. In `src/pages/Home.tsx`, add `label: 'View'` to items in `filteredProjects`.
- **Rationale**: `react-cmdk` ships with Tailwind CSS classes that pull system fonts. Overriding `.command-palette` guarantees Geist is used throughout. `filteredCerts` already specifies `label: 'View'`; setting it on `filteredProjects` unifies the search action cues.

### 5. Project Card Cover Thumbnail Layout
- **Decision**:
  1. In `src/styles/App.css`, change `.list-item.clickable.has-thumb` to a vertical column (`flex-direction: column; padding: 0; overflow: hidden;`).
  2. Style `.project-thumb` to span full width (`width: 100%; height: 140px; object-fit: cover; border-radius: 5px 5px 0 0;`).
  3. Wrap/style `.project-item-text` with appropriate internal padding (`padding: 12px 14px 14px;`).
  4. In `src/pages/Home.tsx`, update thumbnail image request from square 120x120 to cover proportions (e.g. 400x240, 75 quality) via `getOptimizedUrl`.
- **Rationale**: Elevates the project card presentation from a thumbnail list item to a modern cover-card aesthetic matching the design mockup, displaying visual previews from top to middle with labels beneath.

### 6. Tech Stack Hover Dynamics (Certification Parity)
- **Decision**:
  1. Update `.tech-item:hover` in `src/styles/App.css` to use `transform: translateY(-1px);`, `box-shadow: 0 2px 8px rgba(38, 33, 38, 0.08);`, and `background: rgba(120, 120, 128, 0.14);`.
  2. Remove `transform: scale(1.05);`.
- **Rationale**: Harmonizes tech badge hover physics with certification cards for unified visual tactile elevation.

### 7. Certification Card Hover Outline Removal
- **Decision**: Remove `border-color: rgba(38, 33, 38, 0.3);` from `.cert-btn:hover` in `src/styles/App.css`, retaining the default `border-color: rgba(38, 33, 38, 0.15)`.
- **Rationale**: Prevents an intensified outline on hover, keeping the button clean while retaining its background tint, elevation shadow, and translateY shift.

### 8. Experience & Social Links Scale Removal
- **Decision**: Remove `transform: scale(1.02);` from `.list-item-row:hover` in `src/styles/App.css`.
- **Rationale**: Prevents layout crowding and visual jitter during row hover interactions across Experience and Social Links sections.

### 9. Project Card Typography Hierarchy
- **Decision**:
  1. In `src/styles/App.css`, update `.project-item-text .item-title` to `font-size: 15px; font-weight: 600; letter-spacing: -0.35px;`.
  2. Update `.project-item-text .item-meta` to `font-size: 12px; font-weight: 500; color: rgba(60, 60, 67, 0.85); margin-top: 1px;`.
  3. Update `.project-item-text .item-desc` to `font-size: 12px; font-weight: 400; line-height: 1.45; color: #646468; margin-top: 2px;`.
- **Rationale**: Establishes a polished typographic hierarchy with distinct visual weights across card title, role metadata, and description body text.

### 10. Experience & Social Links Typography Parity with Certifications
- **Decision**:
  1. In `src/styles/App.css`, set `.list-item-row .item-title` to `font-size: 14px; font-weight: 500; color: #000000; letter-spacing: -0.30px;`.
  2. Set `.list-item-row .item-subtitle` to `font-size: 12px; font-weight: 400; color: rgba(60, 60, 67, 0.8);`.
  3. Apply matching rules to `.social-links-section .item-title` and `.social-links-section .item-subtitle`.
- **Rationale**: Unifies the visual density and typographic rhythm of experience and social link cards with certification cards (`.cert-btn-title` and `.cert-btn-subtitle`).

### 11. Admin Dashboard Cover Adjustment and Real-Time Card Preview
- **Decision**:
  1. In `src/pages/admin/AdminProjects.tsx`, add a cover thumbnail selection/adjustment control so the admin can specify or adjust the cover image display from uploaded images.
  2. Embed a live "Card Preview" inside the project edit/create form mirroring the public landing page `.list-item.clickable.has-thumb` card structure (cover banner, header, subheader, description).
- **Rationale**: Allows administrators to immediately inspect how the project card will look on the live landing page before persisting changes to Supabase.

## Risks / Trade-offs

- **[Risk]** Safari backdrop-filter compatibility.
  - **Mitigation**: Include `-webkit-backdrop-filter: blur(4px)` prefix.
- **[Risk]** Specificity conflict between `index.css` (`a:hover`) and `App.css`.
  - **Mitigation**: Use `.social-links-section a:hover` which has higher specificity than `a:hover`.
