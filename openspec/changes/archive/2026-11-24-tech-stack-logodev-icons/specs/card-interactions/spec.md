# Spec Delta

## MODIFIED Requirements

### Requirement: Tech stack badges mirror certification hover dynamics
Tech stack category badges—including both logo-only glassmorphic tiles (`.tech-item.tech-item-logo`) and fallback text pills (`.tech-item`)—SHALL adopt the hover interaction of certification buttons, including slight upward translation and elevation shadow without scale transform.

#### Scenario: Hovering over a tech stack badge
- **WHEN** a visitor hovers over any tech stack logo tile or fallback text pill badge
- **THEN** the badge translates slightly upward (`translateY(-1px)`) with subtle box shadow elevation and background highlight
- **AND** the badge does NOT apply a scale transform
