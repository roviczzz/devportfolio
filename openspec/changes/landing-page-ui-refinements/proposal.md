# Proposal

## Why

The portfolio landing page and modal components have minor visual and interaction inconsistencies: the project modal overlay lacks depth due to an opaque, unblurred background; the modal's back button diverges from sibling action buttons in typeface, weight, and color; the command palette defaults to Tailwind system fonts with inconsistent item action labels ('Action' vs 'View'); social links dim completely on hover rather than providing the refined row and text/icon feedback seen in the experience section; project cards display a small thumbnail on the left rather than an engaging cover image layout; certification cards darken their borders on hover; tech stack badges use an aggressive scale transform instead of the subtle elevation found on certification buttons; and scale transforms on experience and social link rows cause jarring layout shifts. Addressing these issues elevates the overall aesthetic polish, layout hierarchy, and tactile consistency across the portfolio.

## What Changes

- **Modal Backdrop Blur**: Add a subtle backdrop blur effect (`backdrop-filter: blur(4px)`) to `.modal-overlay` for the project detail modal.
- **Modal Button Consistency**: Normalize the modal's Back button (`.modal-menu-back`) to match the font weight, typeface (`var(--font-body)` / Geist), and color scheme of the Website and Source Code action buttons.
- **Social Links Hover Behavior**: Align social links with refined row hover interaction (background highlight, elevation, full anchor opacity), remove scale transforms, and introduce focused hover styles for text and icons.
- **Command Palette Typography & Action Labels**: Ensure all text within the command palette renders in the Geist font family, and explicitly set the item action label to 'View' for projects in search results to match certifications.
- **Project Card Cover Thumbnail**: Convert project card thumbnails from small square icons to cover-style banners spanning from the top to the middle of the card across the full width, with text labels (title, role/meta, description) positioned beneath.
- **Tech Stack Hover Parity**: Replicate the certification card hover dynamics (`transform: translateY(-1px)`, elevation shadow, background highlight) on tech stack badges, eliminating the previous scale transform.
- **Certification Card Hover Outline Removal**: Remove the hover outline/border darkening on certification buttons to maintain a clean, border-consistent hover state.
- **Experience & Social Links Hover Scale Removal**: Remove `transform: scale(...)` from `.list-item-row:hover` and `.social-links-section .list-item-row:hover .item-image` to prevent zoom/scale jitter while preserving background and shadow feedback.
- **Card Typography Refinements**: Refine project card typography with distinct hierarchy across headers, subheaders, and description labels (custom font weights and sizes), and align experience and social link item labels to certification cards typography (`font-weight: 500` / 14px title, `font-weight: 400` / 12px subtitle).
- **Admin Dashboard Cover Adjustment & Live Preview**: Add cover display adjustments to the admin projects management interface and provide a live card preview mirroring the public landing page card before applying or updating project records.

## Capabilities

### New Capabilities
- `project-modal`: Presentation and interaction behavior for the project detail modal, including backdrop blur and unified action button styling.
- `command-palette`: Search command palette presentation, Geist typeface enforcement, and unified item action labeling.
- `project-cards`: Cover-style thumbnail layout, presentation, and typography hierarchy for project cards, along with admin dashboard cover display adjustments and live card preview.
- `card-interactions`: Hover state refinements across tech stack, certifications, experience, and social links cards.

### Modified Capabilities
- `social-links`: Interactive hover states and visual feedback for social link entries on the public landing page without scale transforms, adopting certification-style label typography.

## Impact

- Public UI styling in `src/styles/App.css` (modal overlay, modal menu items, command palette font overrides, social link hover states, project card cover layout and typography hierarchy, experience and social links label styling, tech stack hover, cert button hover outline, experience row hover).
- Project list mapping in `src/pages/Home.tsx` to include `label: 'View'` on `filteredProjects` items and updated thumbnail image sizing/aspect.
- Admin dashboard projects management in `src/pages/admin/AdminProjects.tsx` for project cover display adjustment and live project card preview.
- No database schema or Supabase API changes required.
