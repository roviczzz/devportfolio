# github-contributions Specification

## Purpose
Defines how the portfolio keeps a public GitHub contribution snapshot fresh and renders it as a landing-page widget, including what happens when the external source is unavailable.

## Requirements

### Requirement: Daily contribution snapshot refresh

The system SHALL refresh a public snapshot of the configured account's GitHub contribution activity at least once per day and publish it as JSON over HTTPS.

#### Scenario: Scheduled refresh succeeds

- **WHEN** the daily refresh runs and the GitHub source responds with a complete contribution calendar
- **THEN** the published snapshot is replaced with the newly fetched activity
- **AND** the snapshot's most recent day is the day of the refresh

#### Scenario: Incomplete source response is rejected

- **WHEN** the daily refresh receives a response that does not contain a complete, consecutive contribution calendar
- **THEN** the refresh fails without overwriting the previously published snapshot

#### Scenario: Snapshot is publicly readable

- **WHEN** the landing page requests the published snapshot from an allowed origin
- **THEN** the response is JSON and includes the contribution days and the account name

### Requirement: Snapshot payload contract

The published snapshot SHALL contain the GitHub username and one entry for each day in the trailing year, where each entry has an ISO date, a non-negative contribution count, and a level from 0 through 4.

#### Scenario: Well-formed snapshot

- **WHEN** a consumer reads the published snapshot
- **THEN** every day entry has a `YYYY-MM-DD` date, an integer count of zero or greater, and an integer level between 0 and 4
- **AND** the dates are consecutive with no gaps or duplicates

#### Scenario: Entry count matches a full year

- **WHEN** a consumer reads the published snapshot
- **THEN** the number of day entries covers a full year of weekly columns, including the partial leading and trailing weeks

### Requirement: Twenty-six week heatmap

The GitHub contributions widget SHALL display the most recent 26 weeks of activity as a heatmap with seven weekday rows, one column per week, weekday labels, month labels, and a five-step legend.

#### Scenario: Heatmap shows the most recent 26 weeks

- **WHEN** the widget renders a snapshot with at least 182 days of data
- **THEN** the heatmap contains 26 week columns and 7 weekday rows
- **AND** the rightmost column contains the snapshot's most recent day

#### Scenario: Cell shading reflects the contribution level

- **WHEN** a day has contribution level 0, 1, 2, 3, or 4
- **THEN** its cell uses the corresponding step of the widget's five-step color scale
- **AND** the legend shows the same five steps from least to most

#### Scenario: Month and weekday labels

- **WHEN** the heatmap renders
- **THEN** month labels identify the months covered by the displayed weeks
- **AND** weekday labels identify the row positions for Monday, Wednesday, and Friday

### Requirement: Displayed-period summary

The GitHub contributions widget SHALL display the contribution total, current streak, best day, and active-day percentage for the 26-week period shown in the heatmap.

#### Scenario: Contribution total

- **WHEN** the widget renders a period whose daily counts sum to a value
- **THEN** the card displays that sum as the period's contribution total

#### Scenario: Current streak

- **WHEN** the most recent day in the period has at least one contribution
- **THEN** the current streak is the number of consecutive days with at least one contribution ending on that day
- **AND** if the most recent day has zero contributions, the current streak is zero

#### Scenario: Best day

- **WHEN** the period contains days with contributions
- **THEN** the best day is the highest daily count in the period
- **AND** when several days share the highest count, the most recent of those days is reported

#### Scenario: Active-day percentage

- **WHEN** the widget renders a period of 182 days
- **THEN** the active-day percentage is the number of days with at least one contribution divided by 182, rounded to the nearest whole percent
- **AND** a period with no contributions reports zero percent

### Requirement: Immediate render and live refresh

The widget SHALL render contribution data on first paint without waiting for a network response, and SHALL replace it with the published snapshot when that request succeeds.

#### Scenario: Published snapshot replaces rendered data

- **WHEN** the widget has rendered and the published snapshot request returns a valid payload
- **THEN** the heatmap and summary update to the published snapshot without a full-page reload

#### Scenario: Published snapshot is unavailable

- **WHEN** the published snapshot request fails, times out, or returns an invalid payload
- **THEN** the widget keeps displaying the previously rendered data
- **AND** the card remains readable with no empty or collapsed state

#### Scenario: No network dependency for first paint

- **WHEN** the landing page loads while the snapshot endpoint is slow or unreachable
- **THEN** the widget still shows a complete heatmap and summary from available data

### Requirement: Admin creation and preview

The admin widgets editor SHALL list the GitHub contributions widget type and SHALL render the same card in its preview as the public landing page.

#### Scenario: Widget type is selectable

- **WHEN** an admin creates or edits a widget
- **THEN** the type selector offers the GitHub contributions type
- **AND** selecting it requires no account or token input

#### Scenario: Preview matches the public card

- **WHEN** the admin preview panel shows an enabled GitHub contributions widget
- **THEN** the preview renders the heatmap and summary using the same component and data as the landing page

#### Scenario: Existing widget controls still apply

- **WHEN** an admin disables, reorders, renames, or deletes a GitHub contributions widget
- **THEN** the landing page reflects that change exactly as it does for the existing widget types
