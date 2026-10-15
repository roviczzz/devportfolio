# Spec Delta

## ADDED Requirements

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
