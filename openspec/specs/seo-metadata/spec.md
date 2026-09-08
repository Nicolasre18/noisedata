# seo-metadata Specification

## Purpose
TBD - created by archiving change frontend-compliance. Update Purpose after archive.
## Requirements
### Requirement: Per-page title and description
Each of `index.html`, `privacy.html`, and `terms.html` SHALL have a unique `<title>` and `<meta name="description">` (50–160 chars) describing the page purpose.

#### Scenario: Titles and descriptions unique
- **WHEN** the `<head>` of each page is inspected
- **THEN** each page has a distinct title containing "Signal / Noise" and a non-empty description meta tag

#### Scenario: Description length valid
- **WHEN** the description content is measured
- **THEN** its length is between 50 and 160 characters

### Requirement: Open Graph tags on all pages
Each page SHALL include `og:title`, `og:description`, `og:type`, `og:url`, and `og:image` (`/og-image.png` 1200×630) with absolute URLs.

#### Scenario: OG tags present
- **WHEN** the `<head>` of any page is inspected
- **THEN** all required `og:*` meta tags are present with non-empty content

### Requirement: Twitter Card tags on all pages
Each page SHALL include `twitter:card=summary_large_image`, `twitter:title`, `twitter:description`, and `twitter:image` (`/og-image.png`).

#### Scenario: Twitter tags present
- **WHEN** the `<head>` of any page is inspected
- **THEN** `twitter:card` is `summary_large_image` and title/description/image are present

### Requirement: Canonical link on all pages
Each page SHALL include `<link rel="canonical" href="https://<site>/<page>">` with the final Netlify domain.

#### Scenario: Canonical present
- **WHEN** the `<head>` of any page is inspected
- **THEN** a canonical link with absolute HTTPS URL exists

### Requirement: SEO metadata does not break app
Adding SEO tags SHALL NOT alter `app.js` behavior or page layout; tags are head-only.

#### Scenario: App still loads
- **WHEN** the app is opened after SEO changes
- **THEN** encode/decode panels function as before

