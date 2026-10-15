# ascii-background Specification

## Purpose

Defines the animated ASCII glyph field that serves as the landing page's site-wide background: its visual contract with a ground color matching the site's #e8e8e3 background, black ASCII glyphs rendered at 30% opacity, the preservation of standard black text styling while active, and the fallback, accessibility, and lifecycle behavior that keep the page usable without it.

## Requirements

### Requirement: Landing page renders an ASCII glyph field behind all content
The landing page SHALL render a full-bleed animated ASCII glyph field behind all page content, drawn from flowing generated motion using the character ramp ` .,:-+ROVICRODRIGUEZ`, with a ground color of #e8e8e3, black ink (#171717), and 30% opacity, sized for a 13px cell, darkened toward the corners, and with a fluid cursor wake. Page content stays visible, selectable, and clickable above the field.

#### Scenario: Field renders behind content
- **WHEN** a visitor with a WebGL2-capable browser loads the landing page
- **THEN** an animated ASCII field of flowing characters — including the letters of the site owner's name — fills the page background behind all sections at 30% opacity over a #e8e8e3 ground with black glyphs

#### Scenario: Content remains interactive above the field
- **WHEN** a visitor clicks, hovers, or selects text anywhere on the landing page
- **THEN** links, buttons, modals, and text behave exactly as without the field; the background never intercepts pointer or keyboard input

#### Scenario: Cursor produces a fluid wake
- **WHEN** a visitor moves the pointer across the landing page
- **THEN** the field shows a fluid wake that bends and brightens characters near the pointer and settles when the pointer stops

### Requirement: Active field preserves black text theme
While the field is rendering, the landing page's text, headings, borders, and UI accents SHALL display in standard black/dark typography matching the light theme, keeping content readable over the #e8e8e3 ground and 30% opacity glyphs without inverse light-text overrides.

#### Scenario: Text remains black while the field is active
- **WHEN** the field is rendering on the landing page
- **THEN** headings, body copy, list entries, buttons, section titles, and the footer display in standard black text colors that remain readable over the #e8e8e3 background and 30% opacity black glyphs

### Requirement: Absent field leaves the light theme unchanged
When the field cannot render — no WebGL2 support, a failed load, or an error during setup — the landing page SHALL fall back to the current light theme (light ground, dark text) with all content intact and no visible errors or blank states.

#### Scenario: No WebGL2 support
- **WHEN** a visitor loads the landing page in a browser without usable WebGL2
- **THEN** the page renders in its normal light theme with no field, no errors, and all sections and interactions intact

#### Scenario: Field fails to load
- **WHEN** the field's setup throws or its first frame never arrives
- **THEN** the page remains in the light theme with all content visible and interactive

### Requirement: Field honors reduced motion
When the visitor's system requests reduced motion, the field SHALL render as a still composition — no ambient drift and no flowing scene animation — while the page remains fully usable.

#### Scenario: Reduced motion gets a still field
- **WHEN** a visitor with prefers-reduced-motion loads the landing page on a WebGL2-capable browser
- **THEN** the ASCII field appears as a static composition with no continuous animation, and page text remains readable

### Requirement: Field pauses when it cannot be seen
The field SHALL stop rendering work while the page is hidden or the background is scrolled out of view, and SHALL resume when visible again.

#### Scenario: Hidden tab pauses the field
- **WHEN** the visitor switches to another browser tab
- **THEN** the field stops rendering until the tab is visible again

### Requirement: Field cleans up on unmount
When the visitor navigates away from the landing page, all field resources — GPU contexts, listeners, and observers — SHALL be released, with no errors or continued rendering afterward.

#### Scenario: Navigation away releases the field
- **WHEN** the visitor navigates from the landing page to another route
- **THEN** the field is fully torn down with no residual animation, listeners, or console errors

### Requirement: Glyph rendering does not request removed typefaces
The field's glyph atlas SHALL render in a typeface the site already loads (such as Geist) and SHALL NOT request the removed Inter or Rubik families, keeping the typography specification's constraints intact.

#### Scenario: No removed family is requested by the field
- **WHEN** the field renders on any page load
- **THEN** the browser makes no request for Inter or Rubik, and glyph letters render in an already-loaded site typeface
