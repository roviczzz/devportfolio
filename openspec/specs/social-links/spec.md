# social-links Specification

## Purpose

Defines how social links are stored as data, managed through the admin dashboard, and rendered on the public landing page, so link changes never require code edits or redeployments.

## Requirements

### Requirement: Landing page renders social links from stored data
The Social Links section of the landing page SHALL render each entry from stored social link records — displaying the link's name, optional subtitle text, and icon — rather than from hardcoded markup, in the order defined by the admin.

#### Scenario: Stored links render on the landing page
- **WHEN** a visitor loads the landing page and social link records exist
- **THEN** the Social Links section shows one entry per record, each with its name, subtitle (when set), and icon, ordered as configured

#### Scenario: Link destinations work by link type
- **WHEN** a visitor activates a social link entry
- **THEN** web links open in a new tab with safe rel attributes, and email links open the visitor's mail client addressed to the stored email

#### Scenario: Icon renders from the site's icon set
- **WHEN** a social link record with an icon reference is displayed
- **THEN** the icon resolves to one of the site's bundled social icons, rendered at the same size and shape as other list-row icons on the landing page

#### Scenario: No stored links renders no entries
- **WHEN** no social link records exist
- **THEN** the Social Links section renders with no entries and the page shows no errors

### Requirement: Admin can manage social links
The admin dashboard SHALL provide a Social Links management page where an authenticated admin can create, edit, remove, and reorder social link records, choosing each link's name, URL, optional subtitle, and icon from the site's bundled social icons.

#### Scenario: Admin creates a link
- **WHEN** an authenticated admin saves a new social link with a name, URL, optional subtitle, and icon
- **THEN** the record persists and subsequently appears on the public landing page in the configured order

#### Scenario: Admin edits a link
- **WHEN** an authenticated admin changes an existing link's fields and saves
- **THEN** the updated values replace the previous ones on the landing page

#### Scenario: Admin removes a link
- **WHEN** an authenticated admin deletes a social link record
- **THEN** the entry no longer renders on the landing page

#### Scenario: Admin reorders links
- **WHEN** an authenticated admin changes the order of social link records
- **THEN** the landing page renders the entries in the new order

### Requirement: Social link data is publicly readable and admin-writable
Anyone SHALL be able to read social link records without authentication, and only authenticated admins SHALL be able to create, update, or delete them.

#### Scenario: Public read without authentication
- **WHEN** an unauthenticated visitor loads the landing page
- **THEN** social link records are readable and render normally

#### Scenario: Unauthenticated writes are rejected
- **WHEN** an unauthenticated request attempts to create, update, or delete a social link record
- **THEN** the write is rejected and the stored data is unchanged

### Requirement: Social link entries provide targeted hover feedback
The landing page Social Links section SHALL provide row-level hover feedback consistent with experience list items without scale transform, while specifically styling the entry's icon and text without reducing overall element opacity.

#### Scenario: Hovering over a social link row
- **WHEN** a visitor hovers over any social link row
- **THEN** the row displays a background highlight and a subtle box shadow matching the experience section without scale transform
- **AND** the anchor element maintains full opacity without dimming
- **AND** the icon and label text remain distinctly legible with clear contrast and without scaling

### Requirement: Social link entries adopt certification typography hierarchy
Social link entries SHALL render title and subtitle typography matching the visual hierarchy of certification buttons.

#### Scenario: Rendering social link labels
- **WHEN** social link items are displayed on the public landing page
- **THEN** the entry title renders with `font-weight: 500`, `font-size: 14px`, and `letter-spacing: -0.30px` matching certification titles
- **AND** the subtitle label renders with `font-weight: 400`, `font-size: 12px`, and muted contrast matching certification subtitles

