# project-modal Specification

## Purpose

Defines the visual presentation and action controls of the project detail modal, ensuring consistent backdrop effects and unified button styling.

## Requirements

### Requirement: Project modal displays backdrop blur
The project modal container SHALL apply a backdrop blur effect strictly behind the modal dialog content across all supported browsers including Firefox (Gecko) and Chromium-based engines, ensuring active CSS transforms do not cancel or occlude the backdrop blur, while the surrounding full-screen modal overlay SHALL NOT apply a backdrop blur filter over the outside page content.

#### Scenario: Modal overlay renders with backdrop blur
- **WHEN** the project detail modal is opened
- **THEN** the modal dialog container displays a backdrop blur filter behind its content, and the surrounding overlay applies dimming without blurring the outside page content

#### Scenario: Modal dialog displays backdrop blur in Firefox
- **WHEN** the project detail modal is opened in a Firefox-based browser
- **THEN** the modal dialog card renders with the visible frosted glass backdrop blur effect behind its contents rather than an unblurred transparent surface

### Requirement: Modal action buttons share consistent typography and styling
All action items in the project modal footer SHALL share consistent typeface, font weight, and visual styling between navigation links and the modal dismissal button.

#### Scenario: Back button appearance matches sibling action buttons
- **WHEN** the project modal renders its action bar
- **THEN** the Back button displays in the primary body typeface (Geist) with 500 font weight and text color consistent with adjacent action buttons
