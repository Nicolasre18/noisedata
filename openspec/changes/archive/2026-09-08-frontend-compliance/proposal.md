# Proposal: Frontend Compliance & SEO Hardening

## Why

Signal / Noise is a public, local-first static site on Netlify with no legal pages, no HTTPS enforcement, no cookie disclosure, and no SEO/crawler hygiene. Shipping without privacy policy, terms, security headers, and discoverability assets blocks trustworthy public launch and risks crawler/SEO and compliance gaps.

## What Changes

- Add `privacy.html` — operator identity **Optical Transport Lab** (project identity, no personal entity), local-only processing statement, disclosure of Netlify edge/access-log collection, dedicated section clarifying visual noise is obfuscation not encryption and that AES-256-GCM is optional client-side, explicit **Data Retention: None** section.
- Add `terms.html` — full disclaimers (as-is, no warranty, no liability for lost/corrupted data, no guarantee of recoverability, visual noise ≠ encryption, WebM transcoding may introduce errors), prohibited-use clause (illegal/regulated data), no specific jurisdiction (global/neutral language).
- Audit source for secrets — confirm no API keys, tokens, env secrets, source-map leaks, or sensitive data exposed in static bundle.
- Force HTTPS — add explicit HTTP→HTTPS redirect and `Strict-Transport-Security` (HSTS) header in `netlify.toml` (alongside existing `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`).
- Cookie consent banner — fixed bottom banner disclosing infrastructure-only cookies (no tracking), `Got it` dismiss + `Learn more` link to `privacy.html`, dismiss persisted client-side.
- SEO metadata — unique `<title>` + `<meta name="description">` + full Open Graph + Twitter Card tags on all three pages (`index.html`, `privacy.html`, `terms.html`).
- Social preview image — single static `og-image.png` 1200×630, generated visual-noise pattern on dark background matching app aesthetic.
- Favicon set — `✳` brand-mark in standard sizes: `favicon.ico` (32×32) + `favicon-16x16.png` + `favicon-32x32.png` + `apple-touch-icon.png` (180×180), linked from all pages.
- Crawler config — `robots.txt` allowing all crawlers; no `sitemap.xml` (3-page static site, not needed).
- Alt text — dropped: `index.html` has zero `<img>` tags (verified); no alt-text work required. Future images to be handled under standard accessibility practice, out of scope.

## Capabilities

### New Capabilities

- `privacy-policy`: Standalone privacy page with required sections and navigation/footer links.
- `terms-conditions`: Standalone terms page with disclaimers, prohibited use, and neutral jurisdiction language.
- `security-hardening`: Secrets audit plus HTTPS enforcement (redirect + HSTS) via `netlify.toml`.
- `cookie-consent`: Banner UI, copy, persistence, and link to privacy policy.
- `seo-metadata`: Per-page titles, descriptions, OG/Twitter tags, and canonical URLs.
- `site-assets`: Favicon set, social preview image, and `robots.txt` crawler file.

### Modified Capabilities

- None — `openspec/specs/` is empty; this change introduces new capabilities only. No existing spec deltas.

## Impact

- **New files:** `privacy.html`, `terms.html`, `robots.txt`, `og-image.png`, favicons (`favicon.ico`, `favicon-16x16.png`, `favicon-32x32.png`, `apple-touch-icon.png`).
- **Modified files:** `index.html` (head meta, favicon/social links, footer legal links, cookie banner markup), `styles.css` (banner + legal-page styles), `netlify.toml` (redirect + HSTS).
- **No impact:** `app.js`, `crypto.js`, `rs.js`, `bitrate.js`, protocol SN·03, WebM/RS/CRC/SHA-256/GCM flows, test suites.
- **No new dependencies or build step.**
- **Breaking changes:** None.
