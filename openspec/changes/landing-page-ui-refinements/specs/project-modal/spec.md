# Spec Delta

## Purpose

Defines the visual presentation and action controls of the project detail modal, ensuring consistent backdrop effects and unified button styling.

## ADDED Requirements

### Requirement: Project modal displays backdrop blur
The project modal overlay SHALL apply a minimal backdrop blur effect behind the modal dialog content.

#### Scenario: Modal overlay renders with backdrop blur
- **WHEN** the project detail modal is opened
- **THEN** the overlay displays a 4px backdrop blur filter over the underlying page content

### Requirement: Modal action buttons share consistent typography and styling
All action items in the project modal footer SHALL share consistent typeface, font weight, and visual styling between navigation links and the modal dismissal button.

#### Scenario: Back button appearance matches sibling action buttons
- **WHEN** the project modal renders its action bar
- **THEN** the Back button displays in the primary body typeface (Geist) with 500 font weight and text color consistent with adjacent action buttons
