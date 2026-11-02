# Proposal

## Why

During drag-and-drop reordering in the admin panel, rendering an artificial blue dashed placeholder box at the dragged item's origin caused visual clutter and layout collisions with shifting cards. The list reordering animation operates naturally by shifting neighboring cards with `translateY` into the vacated space; therefore, the origin item should simply be hidden (`opacity: 0`) during dragging while the cursor-attached drag ghost remains solid, full-width, and crisp.

## What Changes

- Remove the origin blue container placeholder across all 6 admin tabs.
- Set `opacity: 0` on the dragged list item (`isDragging`), allowing neighboring items to shift smoothly into the vacated gap without overlapping any placeholder container.
- Preserve explicit `e.dataTransfer.setDragImage` on `.admin-item-row` (or `.admin-category-header`) combined with deferred `setTimeout(() => setDraggedIdx(i), 0)` so the floating card preview following the cursor is solid, unclipped, and 100% opaque.
- Apply this fix consistently across all 6 reorderable admin tabs: Projects, Experiences, Certificates, Social Links, Widgets, and Tech Stack.

## Capabilities

### New Capabilities
- `admin-card-reordering`: Drag-and-drop reordering behavior for admin list cards, ensuring solid floating card ghosts and clean slot shifting without origin container artifacts.

### Modified Capabilities
<!-- None -->

## Impact

- **Affected code**: `src/pages/admin/AdminProjects.tsx`, `src/pages/admin/AdminExperiences.tsx`, `src/pages/admin/AdminCertificates.tsx`, `src/pages/admin/AdminSocialLinks.tsx`, `src/pages/admin/AdminWidgets.tsx`, and `src/pages/admin/AdminTechStack.tsx`.
- **User experience**: Clean, fluid drag reordering where neighboring items animate into the vacated gap with no container collisions or duplicate text, and the floating card follows the cursor crisply.
- **Dependencies & APIs**: No new dependencies, database changes, or API changes required.
