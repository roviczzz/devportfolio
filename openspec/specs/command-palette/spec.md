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
Search result entries for projects in the command palette SHALL display 'View' as their action label.

#### Scenario: Project search item shows View label
- **WHEN** a visitor navigates or searches projects in the command palette
- **THEN** each project item displays 'View' as its trailing action label rather than the default 'Action'
