# Proposal

## Why

Currently in the admin dashboard (`AdminProjects.tsx`), managing project images requires navigating three disconnected, vertically stacked sections: image uploads, a redundant "Cover Thumbnail Display" box, and a separate "Real-Time Card Preview". Furthermore, project cover images default to a rigid center focal point (`object-fit: cover`), which frequently crops critical banner details, logos, or subjects without any option to adjust alignment.

Merging cover selection directly into the Real-Time Card Preview and adding an interactive display adjustment modal streamlines the admin authoring experience and ensures project cards always frame cover images optimally both in the editor and on the public landing page.

## What Changes

- **Merge Cover Selection with Card Preview**: Remove the separate "Cover Thumbnail Display" container and integrate cover selection (quick-pick thumbnail strip) directly into the Real-Time Card Preview.
- **Add Cover Display Adjustment Modal**: Introduce an interactive modal triggered from the card preview banner that allows admins to drag and reposition the cover image's focal point (`object-position` X and Y percentages) with real-time feedback, alignment presets (Top, Center, Bottom), and explicit Cancel / Apply actions.
- **Preview Before Applying**: The focal position is interactively previewed in the adjustment modal and only applied to the project form state when the admin confirms "Apply".
- **Persist and Render Cover Focal Position**: Store `cover_position` (e.g. `{ x, y }` or percentage coordinates) in project data and apply it to `.project-thumb` on both the admin preview and the public landing page project cards.

## Capabilities

### New Capabilities
<!-- No brand-new durable system capabilities required -->

### Modified Capabilities
- `project-cards`: Update the cover thumbnail and card preview requirements to specify merged cover selection, interactive focal position adjustment with preview-before-apply workflow, and position rendering on landing page project cards.

## Impact

- **Admin UI**: `src/pages/admin/AdminProjects.tsx` removes the standalone Cover Thumbnail Display block, enriches the Real-Time Card Preview with cover switching and an "Adjust Display" button, and integrates a banner position modal.
- **Modal Component**: Enhance or adapt `PhotoPositionModal` (or dedicated banner position modal) to support project card banner aspect ratio (~380x140 / ~2.7:1).
- **Public UI**: `src/pages/Home.tsx` applies `project.cover_position` to `.project-thumb` inline styles.
- **Data Model**: `src/utils/types.ts` updates `Project` interface to include optional `cover_position?: { x: number; y: number } | string`.
