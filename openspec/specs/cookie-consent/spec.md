# cookie-consent Specification

## Purpose
TBD - created by archiving change frontend-compliance. Update Purpose after archive.
## Requirements
### Requirement: Cookie consent banner displays
The system SHALL display a fixed bottom banner on `index.html` (and optionally on `privacy.html`/`terms.html`) on first visit disclosing that only essential/infrastructure cookies are used and no tracking occurs.

#### Scenario: Banner appears on first visit
- **WHEN** a user visits `index.html` with no prior `localStorage.getItem('cookie-consent')`
- **THEN** a banner is visible at the bottom of the viewport with disclosure text

### Requirement: Banner dismiss persists
The banner SHALL hide after user clicks "Got it" and SHALL persist the dismissal via `localStorage.setItem('cookie-consent','1')` so it does not reappear on subsequent visits.

#### Scenario: Dismiss persists across visits
- **WHEN** user clicks "Got it"
- **THEN** the banner hides and on next page load the banner does not reappear

### Requirement: Banner links to privacy policy
The banner SHALL contain a "Learn more" link that navigates to `privacy.html`.

#### Scenario: Learn more navigates to privacy
- **WHEN** user clicks "Learn more" in the banner
- **THEN** the browser navigates to `privacy.html`

### Requirement: Banner accessibility
The banner SHALL use `role="dialog"` and `aria-live="polite"` and SHALL be keyboard-accessible (dismiss via Enter/Space, focusable button).

#### Scenario: Banner is accessible via keyboard
- **WHEN** user tabs to the "Got it" button and presses Enter
- **THEN** the banner dismisses

### Requirement: No tracking cookies set by application
The application JavaScript itself SHALL NOT set `document.cookie` for tracking; the banner is purely disclosure for Netlify infrastructure cookies.

#### Scenario: No app-set cookies
- **WHEN** the banner logic runs
- **THEN** no `document.cookie` write occurs for analytics/tracking; only `localStorage` is used for dismissal state

