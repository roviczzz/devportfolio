# landing-page-layout Specification

## Purpose

Defines how the public landing page arranges and spaces its sections and entries across viewport sizes, so each view (mobile, tablet, desktop) renders with consistent, intentional spacing.

## Requirements

### Requirement: Project entries are visually separated on mobile
On viewports at or below 706px wide, consecutive project entries in the Projects section of the landing page SHALL be separated by a visible vertical gap of 12px (±2px tolerance), so each entry reads as a distinct card.

#### Scenario: Entries spaced at mobile widths
- **WHEN** the landing page is viewed at a viewport width of 706px or less
- **THEN** each project entry after the first has a 12px vertical separation from the entry above it

#### Scenario: Last entry has no trailing gap
- **WHEN** the landing page is viewed at a viewport width of 706px or less
- **THEN** no extra vertical space is added below the last project entry

### Requirement: Other views keep their existing project entry spacing
The change SHALL NOT alter project entry spacing at viewport widths above 706px, where the grid layout already separates entries; nor SHALL it alter spacing of any section other than Projects.

#### Scenario: Tablet and desktop spacing unchanged
- **WHEN** the landing page is viewed at a viewport width above 706px
- **THEN** project entry positions and spacing are identical to before this change

#### Scenario: Other sections unchanged at mobile widths
- **WHEN** the landing page is viewed at a viewport width of 706px or less
- **THEN** the Tech Stack, Experience, Certifications, and Social Links sections render with the same spacing as before this change

### Requirement: Project entries with a main image show a thumbnail
When a project has at least one image, the landing page Projects section SHALL display the project's main image (its first image) as a thumbnail positioned to the left of the entry's title, role, and description, so each card reads as an image-plus-text entry.

#### Scenario: Entry with an image renders a thumbnail
- **WHEN** the landing page Projects section renders a project that has at least one image
- **THEN** the project's first image is shown as a thumbnail to the left of the entry's title, role, and description

#### Scenario: Thumbnail uses the project's existing main image
- **WHEN** a project entry with images is displayed
- **THEN** the thumbnail is derived from the same main image the project detail view uses as its primary image, rendered through the site's standard image-optimization helper

#### Scenario: Entry without images stays text-only
- **WHEN** the landing page Projects section renders a project that has no images
- **THEN** the entry renders as title, role, and description only, with no thumbnail placeholder and no layout gap reserved for one

#### Scenario: Thumbnail does not change entry spacing rules
- **WHEN** project entries with thumbnails are viewed at any viewport width
- **THEN** the entry separation rules defined by this specification (including the 12px mobile gap at or below 706px and unchanged spacing above 706px) continue to hold
