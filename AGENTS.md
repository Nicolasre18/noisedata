# Repository Guidelines

## Project Structure & Module Organization

This is a local-first static browser application with no build system or backend.

- `index.html` contains the Encode/Decode interface.
- `styles.css` contains the responsive visual design.
- `app.js` contains the packet protocol, CRC checks, visual frame encoder, WebM generation, and decoder.
- `crypto.js` contains optional AES-256-GCM encryption and key derivation (PBKDF2-SHA256).
- `rs.js` contains the Reed–Solomon (GF(256), 16-byte parity, 3-way interleave) encoder/decoder.
- `bitrate.js` contains effective bitrate estimation and WebM/VP9 calibration helpers.
- `tests/protocol.test.js`, `tests/rs.test.js`, `tests/crypto.test.js`, `tests/transcode.test.js`, and `tests/bitrate.test.js` contain Node-based protocol and recovery tests.
- `README.md` documents setup and the current protocol roadmap.

Keep protocol behavior independent from UI changes where practical. Encryption, Reed–Solomon, and bitrate calibration live in focused modules (`crypto.js`, `rs.js`, `bitrate.js`) rather than expanding event-handler logic.

## Build, Test, and Development Commands

Run the app from the repository root:

```bash
python -m http.server 5173
```

Open `http://localhost:5173` in a Chromium-based browser. Use a local server because WebM capture and browser media APIs are not consistently available from `file://` URLs.

Run validation with the bundled Node runtime or a system Node installation:

```bash
node --check app.js
node tests/protocol.test.js
node tests/rs.test.js
node tests/crypto.test.js
node tests/transcode.test.js
node tests/bitrate.test.js
```

All tests must finish with `PASS`.

## Coding Style & Naming Conventions

Use two-space indentation for new multi-line JavaScript, HTML, and CSS. Prefer small functions with descriptive names such as `decodeFrame`, `makePackets`, and `crc32`. Use `camelCase` for JavaScript identifiers, kebab-case for CSS classes, and lowercase filenames. Avoid adding dependencies unless the browser-native implementation is insufficient.

## Testing Guidelines

Tests use Node’s built-in `assert/strict`; there is no test runner or coverage threshold. Extend `tests/protocol.test.js` for packet layout, CRC, duplicate, missing-frame, and corruption cases. Any protocol change must include tests for successful recovery and safe failure without enabling a download.

## Commit & Pull Request Guidelines

No established commit history or message convention is present. Use concise imperative messages, for example: `Improve packet header validation`. Pull requests should explain behavior changes, list validation commands, and include screenshots or a short recording for UI changes. Mention protocol-version changes explicitly because generated videos may no longer be compatible.

## Security & Configuration Tips

All processing is intended to remain local in the browser. Do not add server uploads or claim that visual noise provides encryption. Preserve checksum-gated downloads and never expose a recovered file unless final integrity verification (payload CRC and SHA-256, plus the GCM authentication tag when encrypted) passes.
