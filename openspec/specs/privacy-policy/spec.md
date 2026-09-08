# privacy-policy Specification

## Purpose
TBD - created by archiving change frontend-compliance. Update Purpose after archive.
## Requirements
### Requirement: Privacy policy page exists
The system SHALL provide a standalone `privacy.html` that is visually consistent with `index.html` (same `.topbar`, `.app-shell`, `styles.css` tokens) and accessible from every page footer.

#### Scenario: User navigates to privacy policy
- **WHEN** user clicks "Privacy" in the footer of `index.html`
- **THEN** the browser navigates to `privacy.html` and the page renders with the app shell styling

#### Scenario: Direct access to privacy page
- **WHEN** user directly visits `/privacy.html`
- **THEN** the page loads with correct head metadata, header, footer, and legal content

### Requirement: Privacy policy operator identity
The privacy policy SHALL identify the operator as **Optical Transport Lab** as a project identity (no named individual or registered entity).

#### Scenario: Operator identity visible
- **WHEN** user reads `privacy.html`
- **THEN** the document names "Optical Transport Lab" as the operator

### Requirement: Privacy policy local-processing disclosure
The policy SHALL state that all encode/decode processing occurs locally in the browser and no payload or file content is uploaded to a server.

#### Scenario: Local processing statement present
- **WHEN** user reads the data-collection section of `privacy.html`
- **THEN** the text explicitly states that file/text payloads are processed locally and are not transmitted to a server

### Requirement: Privacy policy infrastructure-logging disclosure
The policy SHALL disclose that the hosting provider (Netlify) may collect standard HTTP access/edge logs (IP, user-agent, timestamps) as part of infrastructure delivery, even though the application itself collects no analytics.

#### Scenario: Netlify logging disclosed
- **WHEN** user reads the privacy policy
- **THEN** a paragraph discloses Netlify edge/access logging as the only server-side data footprint

### Requirement: Privacy policy encryption disclaimer
The policy SHALL include a dedicated section clarifying that visual noise is obfuscation not encryption and that optional AES-256-GCM is end-to-end client-side encryption via `crypto.subtle` (PBKDF2-SHA256 310k).

#### Scenario: Encryption disclaimer present
- **WHEN** user reads the encryption section of `privacy.html`
- **THEN** the text distinguishes visual noise from AES-256-GCM and notes GCM tag as authoritative

### Requirement: Privacy policy data retention
The policy SHALL include an explicit **Data Retention: None** section stating no payload data is retained on servers and all data is ephemeral in the browser.

#### Scenario: Data retention section visible
- **WHEN** user reads `privacy.html`
- **THEN** a "Data Retention" heading states that no data is retained on servers

### Requirement: Privacy policy effective date and contact
The policy SHALL include an effective/last-updated date and a contact reference for the project (e.g., GitHub or generic contact for Optical Transport Lab).

#### Scenario: Effective date present
- **WHEN** user views the bottom of `privacy.html`
- **THEN** an effective date is displayed

