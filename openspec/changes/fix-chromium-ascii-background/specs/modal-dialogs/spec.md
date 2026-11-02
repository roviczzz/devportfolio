# Spec Delta

## MODIFIED Requirements

### Requirement: Light frosted background for modal dialogs
The system SHALL render modal overlay containers with a translucent dark background (`rgba(0, 0, 0, 0.4)`) and a subtle backdrop blur filter (`backdrop-filter: blur(4px)` with `-webkit-backdrop-filter`), and SHALL preserve standard `backdrop-filter` in production minified CSS assets, rendering modal dialog containers with a light frosted glass background (`rgba(255, 255, 255, 0.85)`), backdrop blur filter, and high-contrast dark typography for headers and body content.

#### Scenario: User opens a project modal
- **WHEN** user clicks on any project card
- **THEN** modal overlay appears with a dark translucent layer and subtle 4px backdrop blur across development and production builds, while the modal dialog card appears with a light frosted glass background, backdrop blur, and dark readable text

#### Scenario: User opens a certificate preview
- **WHEN** user clicks on any certificate entry or preview trigger
- **THEN** certificate preview modal overlay and card display with frosted glass backdrop blur styling consistent with the modal theme across development and production builds
