# project-cards Specification

## Purpose

Defines the cover-style thumbnail presentation and card layout for projects on the public landing page.

## Requirements

### Requirement: Project cards display cover style thumbnail
Project card items with thumbnails SHALL render a cover-style preview image spanning the full width of the card from the top to the middle, with descriptive labels positioned beneath.

#### Scenario: Project card renders with cover thumbnail
- **WHEN** a project card containing an image is displayed in the projects section
- **THEN** the thumbnail image displays as a full-width cover banner across the top portion of the card
- **AND** the project title, role metadata, and description text render in a vertical stack directly beneath the cover image
- **AND** cards without thumbnails preserve clean vertical padding and typographic hierarchy

### Requirement: Project card typography hierarchy
Project card labels SHALL render with distinct typographic hierarchy varying font weights and sizes across the card header, subheader, and description body.

#### Scenario: Rendering project card labels
- **WHEN** a project card is displayed on the public landing page
- **THEN** the project title header renders with a prominent font weight (`600` or `500`) and proportional size (`15px`)
- **AND** the role subheader renders with a distinct secondary weight (`500`) and scaled size (`12px`) with subtle contrast
- **AND** the description text renders with regular body weight (`400`) and legible line height (`1.45`)

### Requirement: Admin dashboard project cover adjustment and live preview
The admin projects editor SHALL provide controls to adjust project cover display and render an interactive live card preview before updating or applying changes.

#### Scenario: Adjusting project cover and viewing preview in admin dashboard
- **WHEN** an admin creates or edits a project in the admin dashboard
- **THEN** the interface provides controls to adjust cover thumbnail presentation
- **AND** a live preview reflects the exact landing page project card layout, cover image, and typography hierarchy in real time
- **AND** changes are only committed to the database when the admin confirms the update/save action
