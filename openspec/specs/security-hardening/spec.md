# security-hardening Specification

## Purpose
TBD - created by archiving change frontend-compliance. Update Purpose after archive.
## Requirements
### Requirement: No secrets in frontend bundle
The system SHALL contain no API keys, tokens, hard-coded secrets, private keys, or `BEGIN` blocks in any committed `*.js`, `*.html`, `*.css`, `*.toml` file, and SHALL emit no source maps containing secrets.

#### Scenario: Secrets audit passes
- **WHEN** a grep for patterns `API_KEY|SECRET|TOKEN|sk_|BEGIN PRIVATE|aws_secret|BEGIN RSA` is run over the repo
- **THEN** no matches are found outside of test fixtures or documented placeholders

#### Scenario: No env secrets committed
- **WHEN** the repo is inspected for `.env`, `netlify.env`, or committed `process.env` secrets
- **THEN** no such files or values exist in version control

### Requirement: HTTPS redirect enforced via netlify.toml
The system SHALL enforce HTTP→HTTPS via a Netlify redirect rule in `netlify.toml` that 301-redirects all `http://` requests to `https://`.

#### Scenario: HTTP redirects to HTTPS
- **WHEN** a request is made to `http://<site>/*`
- **THEN** Netlify returns a 301 to `https://:splat` (configured with `force = true`)

### Requirement: HSTS header present
The system SHALL send `Strict-Transport-Security: max-age=31536000; includeSubDomains; preload` for all paths via `[[headers]] for = "/*"` in `netlify.toml`, alongside existing headers (`X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`).

#### Scenario: HSTS header served
- **WHEN** a browser requests any path over HTTPS
- **THEN** the response includes `Strict-Transport-Security` with max-age 31536000, includeSubDomains, and preload

### Requirement: Existing security headers preserved
The system SHALL retain the existing security headers in `netlify.toml` without regression.

#### Scenario: Existing headers still present
- **WHEN** `netlify.toml` is inspected after the change
- **THEN** `X-Frame-Options`, `X-Content-Type-Options`, and `Referrer-Policy` remain configured

