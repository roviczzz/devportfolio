# card-interactions Specification

## Purpose

Defines refined, non-disruptive hover states across tech stack, certification, experience, and social link cards.

## Requirements

### Requirement: Tech stack badges mirror certification hover dynamics
Tech stack category badges—including both logo-only glassmorphic tiles (`.tech-item.tech-item-logo`) and fallback text pills (`.tech-item`)—SHALL adopt the hover interaction of certification buttons, including slight upward translation and elevation shadow without scale transform.

#### Scenario: Hovering over a tech stack badge
- **WHEN** a visitor hovers over any tech stack logo tile or fallback text pill badge
- **THEN** the badge translates slightly upward (`translateY(-1px)`) with subtle box shadow elevation and background highlight
- **AND** the badge does NOT apply a scale transform

### Requirement: Certification cards omit outline on hover
Certification card buttons SHALL maintain a clean hover state without adding or darkening border outlines.

#### Scenario: Hovering over a certification card button
- **WHEN** a visitor hovers over a certification button
- **THEN** the button displays background tint and elevation without altering or darkening the border color

### Requirement: Experience cards omit scale on hover
Experience list item rows SHALL provide background highlight and elevation on hover without scale transform.

#### Scenario: Hovering over an experience card row
- **WHEN** a visitor hovers over an experience row
- **THEN** the row displays a background highlight and box shadow without applying a scale transform

### Requirement: Experience cards adopt certification typography hierarchy
Experience list item rows SHALL render title and subtitle typography matching the visual hierarchy of certification buttons.

#### Scenario: Rendering experience card item labels
- **WHEN** experience items are displayed on the public landing page
- **THEN** the item title renders with `font-weight: 500`, `font-size: 14px`, and `letter-spacing: -0.30px` matching certification titles
- **AND** the company/date subtitle renders with `font-weight: 400`, `font-size: 12px`, and muted contrast matching certification subtitles
