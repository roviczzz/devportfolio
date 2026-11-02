# Spec Delta

## Purpose

Defines drag-and-drop reordering interactions for admin list cards, ensuring drag gestures produce a solid, complete floating card preview and a clean vacated slot without origin container artifacts.

## ADDED Requirements

### Requirement: Card reordering visual feedback
Admin list item cards SHALL provide distinct visual feedback during drag reordering, displaying a full, solid card ghost following the cursor while keeping the vacated list slot transparent to prevent visual container artifacts and text collisions.

#### Scenario: Solid floating card ghost follows cursor
- **WHEN** user initiates a drag gesture on a list item card
- **THEN** the browser drag ghost following the cursor displays the full, unclipped, solid card preview

#### Scenario: Clean vacated slot during drag
- **WHEN** a card is actively being dragged and neighboring cards shift into its position
- **THEN** the dragged card at its origin renders with full transparency (`opacity: 0`) without an artificial container box, allowing neighboring items to shift smoothly into the gap

### Requirement: Drag reordering disabled during active editing
Admin list item cards SHALL disable drag-and-drop reordering whenever an item is being edited or when an edit form is active.

#### Scenario: User clicks or interacts inside form inputs
- **WHEN** user clicks, types, or highlights text within an input or textarea inside an open card form
- **THEN** the system retains standard text cursor and selection behavior without triggering a card drag or repositioning event

#### Scenario: Item is being actively edited
- **WHEN** an admin card is expanded with its inline edit form open
- **THEN** the card element has draggable disabled and rejects drag start events
