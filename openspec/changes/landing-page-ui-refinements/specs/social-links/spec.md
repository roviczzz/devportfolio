# Spec Delta

## ADDED Requirements

### Requirement: Social link entries provide targeted hover feedback
The landing page Social Links section SHALL provide row-level hover feedback consistent with experience list items without scale transform, while specifically styling the entry's icon and text without reducing overall element opacity.

#### Scenario: Hovering over a social link row
- **WHEN** a visitor hovers over any social link row
- **THEN** the row displays a background highlight and a subtle box shadow matching the experience section without scale transform
- **AND** the anchor element maintains full opacity without dimming
- **AND** the icon and label text remain distinctly legible with clear contrast and without scaling

### Requirement: Social link entries adopt certification typography hierarchy
Social link entries SHALL render title and subtitle typography matching the visual hierarchy of certification buttons.

#### Scenario: Rendering social link labels
- **WHEN** social link items are displayed on the public landing page
- **THEN** the entry title renders with `font-weight: 500`, `font-size: 14px`, and `letter-spacing: -0.30px` matching certification titles
- **AND** the subtitle label renders with `font-weight: 400`, `font-size: 12px`, and muted contrast matching certification subtitles
