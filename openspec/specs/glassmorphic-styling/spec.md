# glassmorphic-styling Specification

## Purpose

Defines glassmorphic shader visual styling across interactive controls and establishes readable high-contrast hover states for primary action buttons.

## Requirements

### Requirement: Glassmorphic shader for interactive controls
The system SHALL apply a glassmorphic shader effect with approximately 15% opacity tint, backdrop blur, and subtle translucent border to interactive elements across certifications, tech stack pills, the resume hero button, project list cards, and modal action buttons.

#### Scenario: Interacting with certificate and tech stack items
- **WHEN** user views or hovers over certification buttons, tech stack items, or the resume button
- **THEN** each control displays a 15% translucent frosted glass background with visible backdrop blur and border highlight

#### Scenario: Interacting with project list cards and modal actions
- **WHEN** user views or hovers over project list items or action buttons inside a project modal
- **THEN** each item displays the 15% glassmorphic background with frosted blur and light border

### Requirement: Contact Me button hover contrast
The system SHALL keep the "Contact Me" button text clearly legible and white when hovered, preventing text color from turning black or matching the dark button background.

#### Scenario: User hovers over Contact Me button
- **WHEN** user hovers pointer over the "Contact Me" button
- **THEN** the button text remains white and clearly readable against its dark background
