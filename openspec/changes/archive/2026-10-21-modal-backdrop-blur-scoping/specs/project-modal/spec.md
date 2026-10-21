# Spec Delta

## MODIFIED Requirements

### Requirement: Project modal displays backdrop blur
The project modal container SHALL apply a backdrop blur effect strictly behind the modal dialog content, while the surrounding full-screen modal overlay SHALL NOT apply a backdrop blur filter over the outside page content.

#### Scenario: Modal overlay renders with backdrop blur
- **WHEN** the project detail modal is opened
- **THEN** the modal dialog container displays a backdrop blur filter behind its content, and the surrounding overlay applies dimming without blurring the outside page content
