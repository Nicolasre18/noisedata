# terms-conditions Specification

## Purpose
TBD - created by archiving change frontend-compliance. Update Purpose after archive.
## Requirements
### Requirement: Terms and conditions page exists
The system SHALL provide a standalone `terms.html` visually consistent with `index.html` and accessible from every page footer.

#### Scenario: User navigates to terms
- **WHEN** user clicks "Terms" in the footer
- **THEN** the browser navigates to `terms.html` and the page renders with the app shell styling

### Requirement: Terms as-is and no-warranty disclaimer
The terms SHALL state the service is provided "as is" without warranty of any kind.

#### Scenario: As-is disclaimer present
- **WHEN** user reads `terms.html`
- **THEN** the text includes an "as is" / no-warranty statement

### Requirement: Terms liability limitation
The terms SHALL disclaim liability for lost, corrupted, or unrecoverable data and state no guarantee of recoverability.

#### Scenario: Liability limitation visible
- **WHEN** user reads the disclaimers section of `terms.html`
- **THEN** liability for data loss/corruption is explicitly limited

### Requirement: Terms visual-noise and transcoding disclaimer
The terms SHALL state that visual noise is not encryption and that WebM/VP9 transcoding may introduce errors affecting decodability.

#### Scenario: Transcoding disclaimer present
- **WHEN** user reads `terms.html`
- **THEN** the document notes visual noise ≠ encryption and that transcoding can degrade recoverability

### Requirement: Terms prohibited use clause
The terms SHALL include a prohibited-use clause forbidding use for illegal purposes or for regulated data without appropriate safeguards (examples: medical, financial).

#### Scenario: Prohibited use clause visible
- **WHEN** user reads `terms.html`
- **THEN** a "Prohibited Use" section lists illegal and regulated-data prohibitions

### Requirement: Terms neutral jurisdiction
The terms SHALL use neutral/global language and SHALL NOT name a specific governing jurisdiction, stating the service is offered globally as-is.

#### Scenario: No specific jurisdiction named
- **WHEN** user reads `terms.html`
- **THEN** no country/state jurisdiction is asserted; language is neutral

### Requirement: Terms effective date
The terms SHALL include an effective/last-updated date.

#### Scenario: Terms effective date present
- **WHEN** user views the bottom of `terms.html`
- **THEN** an effective date is displayed

