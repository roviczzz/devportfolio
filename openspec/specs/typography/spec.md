# typography Specification

## Purpose

Defines which typeface families the public landing page and the admin dashboard apply to headings, body copy, technical labels, and monospace text, and how those families are loaded.

## Requirements

### Requirement: Public headings render in Geist
Every heading element on the public landing page (h1 through h6) SHALL be displayed in the Geist typeface.

#### Scenario: Heading typeface on the landing page
- **WHEN** a visitor views the landing page
- **THEN** every heading (h1 through h6) renders in Geist

### Requirement: Admin interface renders in Geist
Text in the admin dashboard SHALL be displayed in the Geist typeface, including body copy, field labels, and toast notifications.

#### Scenario: Admin typeface across the dashboard
- **WHEN** an authenticated admin views any admin page
- **THEN** the interface text, field labels, and toast notifications render in Geist

### Requirement: Removed typefaces are absent
Neither Inter nor Rubik SHALL be declared or requested anywhere in the app.

#### Scenario: No removed family is referenced
- **WHEN** any page of the site loads
- **THEN** no `Inter` or `Rubik` font face is declared or requested

### Requirement: Font families load without redundant requests
Each font family the site uses SHALL be requested at most once per page load, so the browser never fetches the same family twice.

#### Scenario: No duplicate font family request
- **WHEN** any page of the site loads
- **THEN** the browser makes at most one request per font family in use

### Requirement: Body copy renders in Geist
Body copy on the public landing page SHALL be displayed in the Geist typeface, and the Rubik typeface SHALL no longer be declared or loaded anywhere in the app.

#### Scenario: Body copy typeface
- **WHEN** a visitor views body copy on the landing page
- **THEN** it renders in Geist and no Rubik font is requested

### Requirement: Other typefaces are unchanged
Changing the typefaces SHALL NOT alter the technical/display typeface (`--font-tech`, SF Pro Display) or the monospace typeface (JetBrains Mono).

#### Scenario: Monospace text remains JetBrains Mono
- **WHEN** any page renders monospaced text
- **THEN** it displays in JetBrains Mono
