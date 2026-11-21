# Spec Delta

## ADDED Requirements

### Requirement: Four-month heatmap

The GitHub contributions widget SHALL display the most recent 18 weeks (126 days) of activity as a heatmap with seven weekday rows, one column per week, month labels, and a five-step color scale, without weekday labels or a legend.

#### Scenario: Heatmap shows the most recent 18 weeks

- **WHEN** the widget renders a snapshot with at least 126 days of data
- **THEN** the heatmap contains 18 week columns and 7 weekday rows
- **AND** the rightmost column contains the snapshot's most recent day

#### Scenario: Cell shading reflects the contribution level

- **WHEN** a day has contribution level 0, 1, 2, 3, or 4
- **THEN** its cell uses the corresponding step of the widget's five-step color scale

#### Scenario: Month labels only

- **WHEN** the heatmap renders
- **THEN** month labels identify the months covered by the displayed weeks
- **AND** no weekday labels are displayed

#### Scenario: No legend

- **WHEN** the heatmap renders
- **THEN** no Less/More legend is displayed

### Requirement: Displayed-period total

The GitHub contributions widget SHALL display the contribution total for the 18-week period shown in the heatmap, and SHALL NOT display current streak, best day, or active-day percentage.

#### Scenario: Contribution total

- **WHEN** the widget renders a period whose daily counts sum to a value
- **THEN** the card displays that sum as the period's contribution total

#### Scenario: Summary stats are absent

- **WHEN** the widget renders
- **THEN** the card does not display current streak, best day, or active-day percentage

## MODIFIED Requirements

### Requirement: Immediate render and live refresh

The widget SHALL render contribution data on first paint without waiting for a network response, and SHALL replace it with the published snapshot when that request succeeds.

#### Scenario: Published snapshot replaces rendered data

- **WHEN** the widget has rendered and the published snapshot request returns a valid payload
- **THEN** the heatmap and total update to the published snapshot without a full-page reload

#### Scenario: Published snapshot is unavailable

- **WHEN** the published snapshot request fails, times out, or returns an invalid payload
- **THEN** the widget keeps displaying the previously rendered data
- **AND** the card remains readable with no empty or collapsed state

#### Scenario: No network dependency for first paint

- **WHEN** the landing page loads while the snapshot endpoint is slow or unreachable
- **THEN** the widget still shows a complete heatmap and total from available data

### Requirement: Admin creation and preview

The admin widgets editor SHALL list the GitHub contributions widget type and SHALL render the same card in its preview as the public landing page.

#### Scenario: Widget type is selectable

- **WHEN** an admin creates or edits a widget
- **THEN** the type selector offers the GitHub contributions type
- **AND** selecting it requires no account or token input

#### Scenario: Preview matches the public card

- **WHEN** the admin preview panel shows an enabled GitHub contributions widget
- **THEN** the preview renders the heatmap and total using the same component and data as the landing page

#### Scenario: Existing widget controls still apply

- **WHEN** an admin disables, reorders, renames, or deletes a GitHub contributions widget
- **THEN** the landing page reflects that change exactly as it does for the existing widget types

## REMOVED Requirements

### Requirement: Twenty-six week heatmap

**Reason**: Replaced by the four-month heatmap, which removes the legend and weekday labels and enlarges the chart.

**Migration**: Use the "Four-month heatmap" requirement.

### Requirement: Displayed-period summary

**Reason**: Only the period total is retained; streak, best day, and active percentage are removed.

**Migration**: Use the "Displayed-period total" requirement.
