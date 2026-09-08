## 1. Security Hardening & Site Assets

- [x] 1.1 Audit repo for secrets — grep `API_KEY|SECRET|TOKEN|sk_|BEGIN PRIVATE|aws_secret|BEGIN RSA` and inspect `.env`/`process.env` leakage; confirm no source maps contain secrets
- [x] 1.2 Update `netlify.toml` — add `[[redirects]] from="http://*" to="https://:splat" status=301 force=true` and `Strict-Transport-Security: max-age=31536000; includeSubDomains; preload` under `[[headers]] for="/*"` while preserving existing headers
- [x] 1.3 Generate favicon set — render ✳ glyph (`#b8f36d` on `#0b0d0e`) to `favicon.ico` (32×32), `favicon-16x16.png`, `favicon-32x32.png`, `apple-touch-icon.png` (180×180)
- [x] 1.4 Generate `og-image.png` — deterministic 1200×630 PNG with visual-noise pattern + SIGNAL/NOISE wordmark, commit as static asset
- [x] 1.5 Create `robots.txt` — `User-agent: *` + `Allow: /`, verify no `sitemap.xml` exists

## 2. Legal Pages

- [x] 2.1 Create `privacy.html` — copy `index.html` app-shell, add content sections: operator (Optical Transport Lab), local-only processing, Netlify access/edge-log disclosure, encryption disclaimer (visual noise ≠ AES-256-GCM client-side), Data Retention: None, effective date/contact
- [x] 2.2 Create `terms.html` — copy app-shell, add sections: as-is/no-warranty, liability limitation (no recoverability guarantee), visual-noise & WebM/VP9 transcoding disclaimer, prohibited use (illegal/regulated data), neutral global jurisdiction, effective date
- [x] 2.3 Extend `styles.css` — add `.legal` content styles (headings, paragraphs, max-width), `.cookie-banner` styles reusing `--panel`/`--line`/`--green` tokens, and responsive rules

## 3. SEO Metadata

- [x] 3.1 Update `index.html` head — unique `<title>`, `<meta name="description">` (50–160 chars), `og:title/description/type/url/image` (absolute `/og-image.png`), `twitter:card=summary_large_image` + title/description/image, `<link rel="canonical">`, favicon/og-image links
- [x] 3.2 Update `privacy.html` head — distinct title/description, same OG/Twitter/canonical/favicon pattern with page-specific URLs
- [x] 3.3 Update `terms.html` head — distinct title/description, same OG/Twitter/canonical/favicon pattern with page-specific URLs

## 4. Cookie Consent & Navigation

- [x] 4.1 Add footer legal links — `Privacy • Terms` links in footer of `index.html`, `privacy.html`, `terms.html`
- [x] 4.2 Add cookie banner markup & styles — fixed bottom `<div id="cookie-banner" role="dialog" aria-live="polite">` with disclosure text, `Got it` button, `Learn more → privacy.html` link
- [x] 4.3 Implement banner behavior — vanilla JS: check `localStorage.getItem('cookie-consent')`, show if missing, on "Got it" set `localStorage.setItem('cookie-consent','1')` and hide; ensure no `document.cookie` tracking writes, keyboard-accessible (Enter/Space)

## 5. Validation

- [x] 5.1 Smoke test — `python -m http.server 5173`, verify: legal pages render, footer links work, banner shows/dismisses/persists, favicons load, `og-image.png` 1200×630 valid, `robots.txt` allows all, OG tags via https://www.opengraph.xyz, `netlify.toml` redirect+HSTS present
- [x] 5.2 Regression check — `node --check app.js` and `node tests/protocol.test.js && node tests/rs.test.js && node tests/crypto.test.js && node tests/transcode.test.js && node tests/bitrate.test.js` all PASS; confirm no `app.js`/`crypto.js`/`rs.js`/`bitrate.js` regression
