# Spec Delta

## ADDED Requirements

### Requirement: Light-page card presentation

The GitHub contributions widget SHALL render on the light landing-page surface with a translucent frosted-white card that blurs its backdrop like the modal dialogs, and with Geist text in near-black ink. Its profile link, period total, and month labels SHALL use the light page's text colors, and the card SHALL NOT use the dark developer-widget palette or JetBrains Mono.

#### Scenario: Card matches the light landing page

- **WHEN** the widget renders on the landing page or in the admin preview
- **THEN** its card surface is translucent frosted white with a blurred backdrop
- **AND** the profile link, total, and month labels render in near-black ink and the Geist typeface

#### Scenario: Glass treatment matches the modal dialogs

- **WHEN** the widget renders on the landing page or in the admin preview
- **THEN** the card's white opacity and backdrop blur match the modal dialog glass treatment

#### Scenario: Sibling widgets keep their existing styling

- **WHEN** other widget types render in the same hero column
- **THEN** they keep their existing dark card surface and typography

### Requirement: Monochrome heatmap scale

The contribution heatmap SHALL use five ordered monochrome ink steps. Empty cells SHALL use the lightest step and SHALL be visibly lighter than level-1 cells. Each higher contribution level SHALL use a darker ink step than the level below it.

#### Scenario: Empty cells stay distinguishable from level 1

- **WHEN** a displayed week contains both zero-contribution days and level-1 days
- **THEN** the zero-contribution cells use the lightest ink step
- **AND** the level-1 cells are visibly darker than the zero-contribution cells

#### Scenario: Levels increase in darkness

- **WHEN** days with contribution levels 1 through 4 are displayed
- **THEN** each higher level uses a darker ink step than the level below it
