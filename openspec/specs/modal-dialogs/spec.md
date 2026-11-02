# modal-dialogs Specification

## Purpose

Provides modal presentation standards, light translucent frosted aesthetics, responsive phone sizing, reliable page scroll locking across multiple modal interactions, and non-black button hover contrast.

## Requirements

### Requirement: Light frosted background for modal dialogs
The system SHALL render modal overlay containers with a translucent dark background (`rgba(0, 0, 0, 0.4)`) and a subtle backdrop blur filter (`backdrop-filter: blur(4px)` with `-webkit-backdrop-filter`), and SHALL render modal dialog containers with a light frosted glass background (`rgba(255, 255, 255, 0.85)`), backdrop blur filter, and high-contrast dark typography for headers and body content.

#### Scenario: User opens a project modal
- **WHEN** user clicks on any project card
- **THEN** modal overlay appears with a dark translucent layer and subtle 4px backdrop blur, while the modal dialog card appears with a light frosted glass background, backdrop blur, and dark readable text

#### Scenario: User opens a certificate preview
- **WHEN** user clicks on any certificate entry or preview trigger
- **THEN** certificate preview modal overlay and card display with frosted glass backdrop blur styling consistent with the modal theme

### Requirement: Modal button hover contrast
The system SHALL prevent modal action buttons from changing text or icon color to black upon hover, preserving button legibility and visual contrast.

#### Scenario: User hovers over modal action buttons
- **WHEN** user hovers over action buttons inside a project modal or certificate modal
- **THEN** button text and icon colors do not switch to black or unreadable dark tones

### Requirement: Mobile modal responsive layout and touch ergonomics
The system SHALL scale modal dialog containers to a comfortable width (`width: calc(100% - 24px)`, `max-width: 520px`) on mobile viewports at or below 640px wide, and SHALL arrange modal footer action buttons in a vertical stack with minimum 44px touch targets to prevent text truncation and horizontal clipping.

#### Scenario: Viewing modal on mobile viewport
- **WHEN** user views a modal on a viewport 640px wide or narrower
- **THEN** modal occupies `calc(100% - 24px)` (max 520px) width with content scrollable inside, and action buttons are stacked vertically with full-width touch targets without clipping

### Requirement: Centralized body scroll locking
The system SHALL prevent page scrolling when any modal dialog is active and SHALL restore scrolling when all modal dialogs are closed, regardless of how rapidly modals are opened or closed.

#### Scenario: Rapidly opening and closing multiple projects
- **WHEN** user opens a project modal, clicks another project or closes it rapidly
- **THEN** page scrolling is reliably restored after the final modal is dismissed without permanent scroll freezing
