# Spec Delta

## MODIFIED Requirements

### Requirement: Project cards display cover style thumbnail
Project card items with thumbnails SHALL render a cover-style preview image spanning the full width of the card from the top to the middle, applying the configured cover focal position if defined, with descriptive labels positioned beneath.

#### Scenario: Project card renders with cover thumbnail
- **WHEN** a project card containing an image is displayed in the projects section
- **THEN** the thumbnail image displays as a full-width cover banner across the top portion of the card
- **AND** the image applies the project's saved `cover_position` focal alignment (or defaults to `50% 50%` when omitted)
- **AND** the project title, role metadata, and description text render in a vertical stack directly beneath the cover image
- **AND** cards without thumbnails preserve clean vertical padding and typographic hierarchy

### Requirement: Admin dashboard project cover adjustment and live preview
The admin projects editor SHALL provide a merged Real-Time Card Preview featuring inline cover image switching and an interactive modal to adjust and preview image focal display before applying changes.

#### Scenario: Adjusting project cover and viewing preview in admin dashboard
- **WHEN** an admin creates or edits a project with images in the admin dashboard
- **THEN** the Real-Time Card Preview displays the current cover image banner along with an interactive cover thumbnail switcher
- **AND** clicking an alternate image thumbnail immediately promotes that image to cover and updates the card preview banner
- **AND** clicking the adjust display trigger opens a modal with a framed draggable preview matching the card banner aspect ratio
- **AND** dragging within the modal updates the temporary focal coordinates (`X%` and `Y%`) in real time
- **AND** clicking "Cancel" discards changes without updating the project form state
- **AND** clicking "Apply" commits the focal coordinates to the project state, updating the live card preview immediately
- **AND** changes are only persisted to the database when the admin saves or updates the project
