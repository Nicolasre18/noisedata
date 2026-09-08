# site-assets Specification

## Purpose
TBD - created by archiving change frontend-compliance. Update Purpose after archive.
## Requirements
### Requirement: Favicon set from ✳ mark
The system SHALL provide a favicon set derived from the ✳ brand-mark (green `#b8f36d` on `#0b0d0e`) as `favicon.ico` (32×32), `favicon-16x16.png`, `favicon-32x32.png`, and `apple-touch-icon.png` (180×180), referenced from all HTML pages via `<link rel="icon">` and `<link rel="apple-touch-icon">`.

#### Scenario: Favicon links present
- **WHEN** the `<head>` of any page is inspected
- **THEN** links for `icon` (32×32, 16×16) and `apple-touch-icon` (180×180) exist and files are present on disk

#### Scenario: Favicon files exist
- **WHEN** the repo is listed for `favicon*` and `apple-touch-icon.png`
- **THEN** all four files exist and are non-empty

### Requirement: Social preview image 1200×630
The system SHALL provide a single static `og-image.png` at 1200×630 containing a deterministic visual-noise pattern on dark background with the SIGNAL/NOISE wordmark, referenced by `og:image` and `twitter:image` on all pages.

#### Scenario: og-image dimensions correct
- **WHEN** `og-image.png` is inspected
- **THEN** its dimensions are 1200×630 and the file is a valid PNG

#### Scenario: Social tags reference og-image
- **WHEN** any page's `og:image` / `twitter:image` is inspected
- **THEN** the value is `/og-image.png` (or absolute URL ending in `/og-image.png`)

### Requirement: robots.txt allows all and no sitemap
The system SHALL provide `robots.txt` at the site root containing `User-agent: *` + `Allow: /` and SHALL NOT provide `sitemap.xml` (explicitly out of scope for this 3-page site, per grilling decision Q16).

#### Scenario: robots.txt allows crawlers
- **WHEN** `/robots.txt` is fetched
- **THEN** it contains `User-agent: *` and `Allow: /` and does not contain `Disallow: /`

#### Scenario: No sitemap.xml present
- **WHEN** the repo is checked for `sitemap.xml`
- **THEN** no such file exists at the root

### Requirement: Assets preserve visual identity
Favicon and og-image SHALL preserve the app's dark editorial palette (`--bg #0b0d0e`, `--green #b8f36d`).

#### Scenario: Assets use brand palette
- **WHEN** favicon and og-image are visually inspected
- **THEN** they use the dark background and green accent consistent with `styles.css`

