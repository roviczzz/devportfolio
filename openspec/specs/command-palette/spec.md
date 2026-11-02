# command-palette Specification

## Purpose

Defines the typeface consistency and item action labeling within the portfolio search command palette.

## Requirements

### Requirement: Command palette renders in Geist typeface
All text elements inside the command palette interface SHALL be displayed using the Geist typeface.

#### Scenario: Command palette text elements render in Geist
- **WHEN** the command palette is displayed
- **THEN** search input text, category headers, list item titles, subtitles, and action labels render using the Geist font family

### Requirement: Project search items display View action label
Search result entries for projects in the command palette SHALL display 'View Project' as their trailing action label, and SHALL display the project's short description as the item subtitle.

#### Scenario: Project search item shows View label
- **WHEN** a visitor navigates or searches projects in the command palette
- **THEN** each project item displays 'View Project' as its trailing label rather than the default 'Action'

#### Scenario: Project item shows short description
- **WHEN** a project item is rendered in the command palette
- **THEN** its subtitle is the project's short description and not its role

### Requirement: Project preview card in command palette
The command palette SHALL display a preview card above the project list for the hovered or keyboard-active project, showing its cover thumbnail, title, short description and tags. The card SHALL slide in with animation, except when the visitor prefers reduced motion.

#### Scenario: Hover shows preview
- **WHEN** a visitor hovers a project item in the command palette
- **THEN** that item becomes the active item and a preview card for that project is shown at the top of the palette

#### Scenario: Hover overrides keyboard selection
- **WHEN** a visitor moves the active item with the arrow keys and then hovers a different project item
- **THEN** the hovered item becomes the active item and the preview shows it, and subsequent arrow keys continue from the hovered item

#### Scenario: Preview and Projects heading stay pinned while scrolling
- **WHEN** a visitor scrolls the project list in the command palette
- **THEN** the preview card and the 'Projects' heading remain fixed at the top and only the project items scroll

#### Scenario: Keyboard navigation updates preview
- **WHEN** a visitor moves the active item with the arrow keys
- **THEN** the preview card shows the newly active project

#### Scenario: Reduced motion
- **WHEN** the visitor has `prefers-reduced-motion: reduce` set
- **THEN** the preview card appears without slide animation

#### Scenario: Project without images
- **WHEN** the active project has no images
- **THEN** the preview card renders without a thumbnail and does not break layout

#### Scenario: Touch devices
- **WHEN** the palette is used on a device without hover
- **THEN** the preview follows the active item and does not shift the list unexpectedly

### Requirement: Preview is never blank while projects are listed
The preview card SHALL always show the active project whenever the filtered project list is non-empty, and SHALL only be empty when the filtered list is empty. Animation state SHALL NOT prevent the card content from rendering.

#### Scenario: Preview shown on open
- **WHEN** the project page opens with at least one result
- **THEN** the preview shows the first (active) project without any hover or key press

#### Scenario: Preview follows every active-item change
- **WHEN** the active item changes by hover, arrow keys or search filtering
- **THEN** the preview ends up showing the newly active project, and is empty only if the filtered list is empty
