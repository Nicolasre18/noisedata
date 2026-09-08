## Context

Signal / Noise is a 100% static browser app (no build step, `publish = "."` on Netlify). `index.html` is a single-page app shell; `netlify.toml` currently sets only `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`. No legal pages, no security redirects, no cookie disclosure, no SEO/social metadata, no favicon, no `robots.txt`, and no generated `og-image`. `openspec/specs/` is empty. All processing is local-first (AES-GCM via `crypto.subtle`, RS in `rs.js`).

Constraints: no backend, no env secrets expected, keep dark editorial aesthetic (`Space Grotesk` / `DM Mono`, `--green`/`--orange`), keep no-build workflow, avoid new dependencies.

## Goals / Non-Goals

**Goals:**
- Ship `privacy.html` and `terms.html` consistent with app shell, covering Netlify infra disclosure, encryption disclaimer, retention, and full T&C disclaimers.
- Harden `netlify.toml` with explicit HTTP→HTTPS redirect + HSTS and verify no secrets leak in static bundle.
- Add infrastructure-only cookie banner with persist + link to privacy.
- Add per-page SEO (title/description/OG/Twitter/canonical) and site assets (favicon set from ✳, 1200×630 noise og-image, `robots.txt`).

**Non-Goals:**
- `sitemap.xml` (rejected — 3-page site, `robots.txt` sufficient per grilling Q16).
- Alt-text work (rejected — zero `<img>` tags verified; Q17).
- Analytics/tracking, PWA manifest, i18n, backend, or protocol changes (`app.js`/`crypto.js`/`rs.js`/`bitrate.js` untouched).

## Decisions

**1. Legal pages reuse app shell, not a separate template**
- `privacy.html` / `terms.html` copy `index.html` `<head>` + `.topbar` + `.app-shell` structure and `styles.css`, with a `.legal` content block. Alternative rejected: shared templating/SSG — adds build step for 2 pages, violates no-build constraint.
- Each has own `<title>`, `<meta name="description">`, canonical, OG/Twitter, favicon links. SEO copy is page-specific (privacy: "how data stays local"; terms: "as-is, no warranty").
- Footer on all pages gets `Privacy • Terms` links.

**2. Security hardening in `netlify.toml`**
- Add `[[redirects]] from="http://*"` / `https://:splat` force 301, or `[[headers]]` with HSTS? Netlify idiom: `[[redirects]] from = "http://*" to = "https://:splat" status = 301 force = true` + add `Strict-Transport-Security: max-age=31536000; includeSubDomains; preload` under `[[headers]] for = "/*"`.
- Alternative considered: Cloudflare-only HTTPS — rejected, must be repo-declared.
- Secrets audit: `grep` for `API_KEY|SECRET|TOKEN|sk_|-----BEGIN|aws_` across `*.js,*.html,*.toml`, plus manual review of `app.js`/`crypto.js` for hardcoded keys and of `netlify.toml` for env vars. No `sourceMap` emitted, so nothing to leak.

**3. Cookie banner: vanilla JS + localStorage**
- Markup: fixed bottom `<div id="cookie-banner">` with text + `Got it` button + `Learn more → privacy.html`, injected in `index.html` (and optionally legal pages for consistency).
- Behavior: on load check `localStorage.getItem('cookie-consent')`; if missing show banner; on dismiss set `cookie-consent=1` and hide. No `document.cookie` used — banner is disclosure-only for Netlify infra cookies.
- Alternative rejected: third-party CMP (OneTrust etc.) — overkill for essential-only disclosure (Q9/Q10).
- ARIA: `role="dialog" aria-live="polite"`.

**4. SEO metadata per page**
- `index.html`: `title="Signal / Noise — Visual Noise Transport"` (keep brand), `description` ~150 chars about encoding files into resilient visual noise; `og:type=website`, `og:image=/og-image.png` (1200×630), `twitter:card=summary_large_image`.
- `privacy.html` / `terms.html`: distinct titles (`Privacy Policy — Signal / Noise`), descriptions summarizing page, same `og:image`, `og:type=article`, canonical `https://<site>/privacy.html` etc. (site URL from Netlify domain; placeholder with TODO if not yet known).
- No JSON-LD needed for this scope.

**5. Site assets generation**
- Favicon: render ✳ glyph (same green `#b8f36d` on `#0b0d0e`) to SVG then rasterize to required PNGs + ICO. Use a one-off Node `canvas` or `sharp` script, or hand-author SVG + export; commit outputs: `favicon.ico`, `favicon-16x16.png`, `favicon-32x32.png`, `apple-touch-icon.png`. Link via `<link rel="icon">` + `<link rel="apple-touch-icon">`.
- `og-image.png`: generate 1200×630 canvas with seeded multi-block luminance noise (reuse `app.js` visual logic at small scale) + centered `SIGNAL/NOISE` wordmark. Commit as static file, referenced by all pages' `og:image`/`twitter:image`.
- `robots.txt`: `User-agent: *\nAllow: /\n` (no Sitemap directive since no sitemap). Alternative rejected: adding Sitemap — unnecessary for 3 pages.

**6. Styling and behavior isolation**
- New CSS appended to `styles.css`: `.cookie-banner`, `.legal`, `.legal h2` etc., reusing `--panel`, `--line`, `--green` tokens. No JS framework.

## Risks / Trade-offs

- **HSTS preload locks in HTTPS** → Mitigation: use `max-age=31536000` without `preload` on first deploy; add preload only after confirming HTTPS stable.
- **Canonical URLs need final domain** → Mitigation: use placeholder `https://signal-noise.example` and replace at deploy; document TODO in spec.
- **Favicon ICO generation without `sharp`** → Mitigation: ship PNGs first (all modern browsers accept PNG favicon); ICO can be converted via offline tool and is non-blocking.
- **Legal copy not lawyer-reviewed** → Mitigation: mark as template, include neutral jurisdiction language per grilling, and note review recommended before GA.
- **Banner persistence via localStorage may be cleared** → Acceptable; banner is disclosure-only, re-showing is safe.
- **og-image generation reproducibility** → Mitigation: deterministic seed; commit output so no runtime generation needed.

## Migration Plan

1. Add assets (`og-image.png`, favicons, `robots.txt`) — no deploy risk.
2. Update `netlify.toml` (redirect + HSTS) — verify in Netlify preview.
3. Update `index.html` head + new `privacy.html`/`terms.html` + `styles.css` + banner JS.
4. Smoke test: validate HTML, check OG previews (https://www.opengraph.xyz), confirm banner dismiss persists, confirm HTTPS redirect.
5. Rollback: revert `netlify.toml` headers/redirects and remove new files — no data migration.

## Open Questions

- None blocking — domain for canonical URLs to be confirmed at deploy (Netlify site name).
